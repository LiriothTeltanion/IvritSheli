"""
Module: demonstration journey
Purpose: Give the public read-only demo a learner with five weeks of practice to look at.
Author: Kevin "Lirioth" Cusnir
Date: 2026-12-27 | TZ: Asia/Jerusalem
Notes: Sample data, shown under the demo banner and never mixed with a real account. It is rebuilt in memory
       once a day, so opening the demo needs no trip to the learner database and its streak never goes stale.
"""

from __future__ import annotations

import copy
import threading
from collections.abc import Callable, Mapping, Sequence
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from ivrit_sheli.cloud_repository import CloudLearningRepository
from ivrit_sheli.cloud_store import StateResult
from ivrit_sheli.database import Database
from ivrit_sheli.gamification import chest_bonus, streak_bonus
from ivrit_sheli.hebrew_alphabet import HEBREW_ALPHABET
from ivrit_sheli.repository import LearningRepository, utc_now
from ivrit_sheli.seed import STARTER_ITEMS

DEMO_NAME = "Ivrit Sheli Demo"
JOURNEY_DAYS = 35
# Days ago on which the three goals were done. Today's practice met them too, so its chest is open and the big one is next.
CHEST_DAYS = (9, 7, 5, 2, 0)
# How far this sample learner has gone in each topic: words started, and how many of those are mastered.
TOPIC_PROGRESS: Mapping[str, tuple[int, int]] = {
    "greetings": (12, 10),
    "family": (11, 7),
    "food": (12, 8),
    "home": (9, 4),
    "numbers": (10, 6),
    "time": (8, 3),
    "transport": (7, 2),
    "weather": (6, 2),
    "shopping": (6, 1),
    "nature": (5, 1),
    "health": (4, 0),
}
# Lesson, attempts, correct ones, days ago last practised, and days ago finished.
LESSON_PROGRESS: tuple[tuple[str, int, int, int, int | None], ...] = (
    ("a0.greetings", 12, 11, 25, 25),
    ("a0.survival", 12, 10, 20, 20),
    ("a0.first_sentences", 12, 10, 16, 16),
    ("a1.daily_life", 14, 11, 0, None),
    ("a1.people_places", 9, 7, 2, None),
    ("a1.questions", 5, 4, 5, None),
)
LETTERS_STARTED = 22
LETTERS_MASTERED = 15
# Days ago without practice. The current streak starts after the most recent one.
QUIET_DAYS = frozenset({14, 15, 21, 26, 27, 28, 33})


def build_demo_journey(
    repository: LearningRepository,
    database: Database,
    catalog: Sequence[Mapping[str, Any]],
    now: datetime,
) -> None:
    """Fill one empty learner database with a believable, deterministic journey.

    Args:
        repository: Repository over an empty database.
        database: The same database, for dated rows the repository always stamps with today.
        catalog: Reviewed practice concepts.
        now: The moment the journey ends.

    Returns:
        None.

    Example:
        Called by `DemoJourneyStore`.
    """
    repository.ensure_default_profile(DEMO_NAME)
    for payload in STARTER_ITEMS[:6]:
        repository.create_item(dict(payload))
    by_topic: dict[str, list[Mapping[str, Any]]] = {}
    for concept in catalog:
        by_topic.setdefault(str(concept["theme"]), []).append(concept)
    words: list[tuple[int, bool]] = []
    for topic, (started, mastered) in TOPIC_PROGRESS.items():
        for index, concept in enumerate(by_topic.get(topic, [])[:started]):
            item = repository.get_or_create_dictionary_item(
                int(concept["dictionary_entry_id"]), dict(concept)
            )
            words.append((int(item["id"]), index < mastered))

    def stamp(days_ago: int, minute: int = 0) -> str:
        moment = (now - timedelta(days=days_ago)).replace(hour=6, minute=0, second=0, microsecond=0)
        moment += timedelta(minutes=minute)
        # A visitor before the usual 06:00 UTC session must never see future practice.
        if days_ago == 0:
            moment = min(moment, now)
        return moment.isoformat(timespec="seconds")

    practised = [day for day in range(JOURNEY_DAYS - 1, -1, -1) if day not in QUIET_DAYS]
    with database.transaction() as connection:
        connection.execute("DELETE FROM xp_ledger")
        connection.execute("DELETE FROM user_events")
        connection.execute("DELETE FROM unlocked_achievements")
        connection.execute("UPDATE learning_items SET created_at = ?", (stamp(JOURNEY_DAYS - 1),))
        for position, (item_id, mastered) in enumerate(words):
            first_day = practised[position * (len(practised) - 6) // max(1, len(words))]
            connection.execute(
                "UPDATE learning_items SET created_at = ? WHERE id = ?", (stamp(first_day), item_id)
            )
            due = position % 9 == 4 and not mastered
            # Starter items are due immediately. Keep real review examples ahead of them
            # even when the daily snapshot is first built at exactly midnight UTC.
            interval = 21 if mastered else 3
            reviewed = stamp(1 + interval if due else position % 6)
            connection.execute(
                """
                UPDATE review_state SET interval_days = ?, repetitions = ?, due_at = ?, last_reviewed_at = ?
                WHERE item_id = ?
                """,
                (
                    interval,
                    6 if mastered else 2,
                    stamp(1) if due else stamp(-9 if mastered else -2),
                    reviewed,
                    item_id,
                ),
            )
            level = 0.86 if mastered else 0.42 + (position % 5) * 0.05
            connection.execute(
                """
                INSERT OR REPLACE INTO skill_mastery(
                    concept_key, concept_type, recognition, production, listening, speaking,
                    observations, updated_at
                ) VALUES(?, 'item', ?, ?, ?, ?, ?, ?)
                """,
                (
                    f"item:{item_id}", level, max(0.0, level - 0.12), max(0.0, level - 0.06),
                    max(0.0, level - 0.2), 8 if mastered else 3, reviewed,
                ),
            )
        modalities = ("recognition", "listening", "production", "recognition", "speaking")
        known = [word for word in words if word[1]] or [(1, True)]
        learning = [word for word in words if not word[1]] or [(1, False)]
        turn = 0
        for day in practised:
            for minute in range(11 + (day * 7) % 6):
                # Mastered words earned it: they take three answers of every four.
                pool = known if turn % 4 else learning
                item_id, mastered = pool[(turn - turn // 4) % len(pool)] if turn % 4 else pool[turn // 4 % len(pool)]
                modality = modalities[turn % len(modalities)]
                correct = turn % 7 != 3
                connection.execute(
                    """
                    INSERT INTO attempts(
                        item_id, exercise_type, modality, is_correct, response_ms, confidence,
                        hints_used, mistake_category, answer_text, created_at
                    ) VALUES(?, 'daily_practice', ?, ?, ?, ?, 0, ?, NULL, ?)
                    """,
                    (
                        item_id, modality, int(correct), 2400 + (turn % 9) * 310,
                        4 if mastered else 3, None if correct else ("spelling", "vocabulary")[turn % 2],
                        stamp(day, minute),
                    ),
                )
                connection.execute(
                    """
                    INSERT INTO xp_ledger(action, amount, source_type, source_id, metadata_json, created_at)
                    VALUES(?, ?, 'learning_item', ?, '{}', ?)
                    """,
                    (
                        "speaking_attempt" if modality == "speaking" else "correct_review",
                        20 if modality == "speaking" else 10 if correct else 4,
                        str(item_id), stamp(day, minute),
                    ),
                )
                turn += 1
            run = 0
            while day + run < JOURNEY_DAYS and day + run not in QUIET_DAYS:
                run += 1
            if streak_bonus(run):
                connection.execute(
                    """
                    INSERT INTO xp_ledger(action, amount, source_type, source_id, metadata_json, created_at)
                    VALUES('streak_day', ?, 'streak', ?, '{}', ?)
                    """,
                    (streak_bonus(run), stamp(day)[:10], stamp(day, 30)),
                )
            connection.execute(
                """
                INSERT INTO user_events(event_type, entity_type, entity_id, payload_json, created_at)
                VALUES('review_submitted', 'learning_item', ?, '{}', ?)
                """,
                (str(words[day % len(words)][0]) if words else None, stamp(day)),
            )
        connection.executemany(
            """
            INSERT INTO curriculum_progress(
                lesson_key, status, meaningful_attempts, successful_attempts,
                last_practiced_at, completed_at, updated_at
            ) VALUES(?, ?, ?, ?, ?, ?, ?)
            """,
            [
                (
                    key, "completed" if finished is not None else "in_progress", attempts, correct,
                    stamp(last), stamp(finished) if finished is not None else None, stamp(last),
                )
                for key, attempts, correct, last, finished in LESSON_PROGRESS
            ],
        )
        for position, unit in enumerate(HEBREW_ALPHABET[:LETTERS_STARTED]):
            known_letter = position < LETTERS_MASTERED
            successes = 2 if known_letter else 1
            connection.execute(
                """
                INSERT INTO alphabet_progress(
                    letter_key, stage, recognition_successes, sound_successes, word_successes,
                    review_count, first_practiced_at, last_practiced_at, next_review_at, revision, updated_at
                ) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    unit.key, "mastered" if known_letter else "practiced", successes, successes, successes,
                    successes * 3, stamp(30), stamp(position % 8), stamp(-7), successes * 3, stamp(position % 8),
                ),
            )
        connection.executemany(
            """
            INSERT INTO xp_ledger(action, amount, source_type, source_id, metadata_json, created_at)
            VALUES('daily_tasks', ?, 'daily_tasks', ?, '{}', ?)
            """,
            [(chest_bonus(1), stamp(day)[:10], stamp(day, 40)) for day in CHEST_DAYS],
        )
        repository._unlock_achievements(connection, stamp(3))
        connection.execute(
            """
            UPDATE profiles
            SET cefr_band = 'A1', hebrew_level = 'A1', avatar_frame_id = 'frame-11',
                profile_phrase_id = 'phrase-10', profile_scene_id = 'scene-06', avatar_preset_id = 'art-people-01',
                profile_emblem_id = 'emblem-02', name_style_id = 'name-03', level_medal_id = 'medal-05',
                celebration_id = 'party-04',
                learner_mode = 'explorer', guided_mode = 0, daily_minutes = 15,
                onboarding_completed = 1, first_steps_completed = 1, first_steps_step = 5
            WHERE id = 1
            """
        )


class DemoJourneyStore:
    """Serve the shared demo learner from memory and never keep a change.

    Args:
        catalog: Reads the reviewed practice concepts when the journey is first needed.

    Example:
        >>> DemoJourneyStore(list).read_state("demo")["format"]
        'ivrit-sheli-postgres-state-v2'
    """

    def __init__(self, catalog: Callable[[], Sequence[Mapping[str, Any]]]) -> None:
        self._catalog = catalog
        self._lock = threading.Lock()
        self._built_for: date | None = None
        self._state: dict[str, Any] = {}

    def read_state(self, user_id: str) -> dict[str, Any]:
        """Return today's journey. Callers only hydrate from it, so it is not copied."""
        del user_id
        now = utc_now().astimezone(timezone.utc)
        with self._lock:
            if self._built_for != now.date():
                database = Database(Path(":memory:"))
                database.initialize()
                try:
                    build_demo_journey(
                        LearningRepository(database), database, self._catalog(), now
                    )
                    self._state = CloudLearningRepository._snapshot(database)
                finally:
                    database.close()
                self._built_for = now.date()
            return self._state

    def mutate_state(
        self,
        user_id: str,
        operation: Callable[[dict[str, Any]], tuple[dict[str, Any], StateResult]],
    ) -> StateResult:
        """Run an operation and forget what it changed: the demo belongs to everyone."""
        _, result = operation(copy.deepcopy(self.read_state(user_id)))
        return result
