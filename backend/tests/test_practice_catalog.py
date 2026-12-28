"""Daily practice over the whole reviewed dictionary."""

from __future__ import annotations

from datetime import datetime, timedelta
from pathlib import Path
from typing import Any

import pytest

import ivrit_sheli.repository as repository_module
from ivrit_sheli.audio import AudioService
from ivrit_sheli.config import Settings
from ivrit_sheli.database import Database
from ivrit_sheli.dictionary import DEMO_ENTRIES, DictionaryStore
from ivrit_sheli.local_learning_engine import CURRICULUM_LESSONS, LocalLearningEngine
from ivrit_sheli.practice_catalog import new_words, reviewed_concept, similar_words
from ivrit_sheli.repository import LearningRepository


@pytest.fixture(scope="module")
def catalog() -> list[dict[str, Any]]:
    store = DictionaryStore(Path(":memory:"))
    store.initialize()
    store.seed_demo()
    return [reviewed_concept(card) for card in store.reviewed_cards()]


@pytest.fixture()
def repository() -> LearningRepository:
    database = Database(Path(":memory:"))
    database.initialize()
    repo = LearningRepository(database)
    repo.ensure_default_profile()
    return repo


class _Clock:
    """Move the practice day without waiting for it."""

    def __init__(self, monkeypatch: pytest.MonkeyPatch) -> None:
        self.offset = timedelta()
        clock = self
        real = datetime

        class Shifted(datetime):
            @classmethod
            def now(cls, tz: Any = None) -> datetime:
                return real.now(tz) + clock.offset

        # `utc_now` and `iso_now` read this same class, so shifting it once moves them all.
        monkeypatch.setattr(repository_module, "datetime", Shifted)

    def next_day(self) -> None:
        self.offset += timedelta(days=1)


def _practise(
    repo: LearningRepository,
    catalog: list[dict[str, Any]],
    *,
    miss_first: bool = False,
) -> dict[str, Any]:
    session = repo.practice_today(catalog=catalog)["session"]
    missed = False
    for index, step in enumerate(session["plan"]["steps"]):
        if miss_first and not missed and step["kind"] == "retrieval":
            repo.submit_practice_step(
                session["id"],
                step["key"],
                {"idempotency_key": f"miss-{index:04d}", "outcome": "failed", "is_correct": False},
            )
            missed = True
        repo.submit_practice_step(
            session["id"],
            step["key"],
            {
                "idempotency_key": f"step-{index:04d}",
                "outcome": "completed",
                "is_correct": True,
                "confidence": 4,
            },
        )
    return session


def _words(session: dict[str, Any]) -> list[str]:
    return [
        step["concept"]["hebrew_text"]
        for step in session["plan"]["steps"]
        if step["kind"] == "retrieval"
    ]


def test_every_reviewed_word_is_a_complete_practice_concept(catalog: list[dict[str, Any]]) -> None:
    lessons = {lesson.key for lesson in CURRICULUM_LESSONS}

    assert len(catalog) == len(DEMO_ENTRIES) == 300
    assert len({concept["concept_key"] for concept in catalog}) == 300
    for concept in catalog:
        assert concept["lesson_key"] in lessons
        for field in (
            "hebrew_with_niqqud",
            "transliteration",
            "translation_en",
            "translation_es",
            "visual_id",
        ):
            assert concept[field], (concept["hebrew_text"], field)
        assert all(concept["visual"]["alt"][locale] for locale in ("en", "es", "he"))


@pytest.mark.parametrize("band", ["A0", "A1", "A2", "B1"])
def test_every_level_can_reach_all_words(catalog: list[dict[str, Any]], band: str) -> None:
    known: set[str] = set()
    for _day in range(100):
        known |= {word["hebrew_text"] for word in new_words(catalog, known, band=band, count=3)}

    assert known == {concept["hebrew_text"] for concept in catalog}


def test_new_words_mix_themes_and_every_theme_advances(catalog: list[dict[str, Any]]) -> None:
    first = new_words(catalog, set(), band="A0", goals=["daily_life"], count=3)
    second = new_words(
        catalog,
        {word["hebrew_text"] for word in first},
        band="A0",
        goals=["daily_life"],
        count=3,
    )

    assert first[0]["theme"] == "greetings"
    assert len({word["theme"] for word in first}) == 3
    assert not {word["theme"] for word in first} & {word["theme"] for word in second}


def test_goals_and_level_change_the_lesson(catalog: list[dict[str, Any]]) -> None:
    work = new_words(catalog, set(), band="A2", goals=["workplace"], count=3)
    talk = new_words(catalog, set(), band="A2", goals=["speaking"], count=3)

    assert work[0]["level"] == talk[0]["level"] == "A2"
    assert work[0]["theme"] != talk[0]["theme"]


def test_daily_minutes_add_words_without_exceeding_eight(catalog: list[dict[str, Any]]) -> None:
    def retrievals(minutes: int, mode: str) -> int:
        plan = LocalLearningEngine().build_daily_plan(
            {"cefr_band": "A0", "learner_mode": mode, "daily_minutes": minutes},
            [],
            catalog=catalog,
        )
        return sum(step["kind"] == "retrieval" for step in plan["steps"])

    assert retrievals(10, "guided") == 3
    assert retrievals(30, "guided") == 5
    assert retrievals(180, "experienced") == 8


def test_due_items_leave_room_for_a_new_word(catalog: list[dict[str, Any]]) -> None:
    due = [
        {"item_id": index, "hebrew_text": f"מילה {index}", "due_now": 1, "source": "personal"}
        for index in range(1, 9)
    ]

    plan = LocalLearningEngine().build_daily_plan(
        {"cefr_band": "A0", "learner_mode": "guided"}, due, catalog=catalog
    )

    assert plan["focus"]["review_words"] == 2
    assert plan["focus"]["new_words"] == 1


def test_practised_words_join_the_collection_and_come_back(
    repository: LearningRepository,
    catalog: list[dict[str, Any]],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    clock = _Clock(monkeypatch)
    first = _practise(repository, catalog, miss_first=True)

    saved = {item["hebrew_text"] for item in repository.list_items()}
    assert saved == set(_words(first))
    assert all(
        item["source_label"].startswith("dictionary:") for item in repository.list_items()
    )

    clock.next_day()
    second = repository.practice_today(catalog=catalog)["session"]

    assert second["id"] != first["id"]
    assert _words(second) != _words(first)
    assert second["plan"]["focus"]["new_words"] >= 1
    assert second["plan"]["focus"]["review_words"] >= 1


def test_a_learner_meets_a_new_word_every_day_for_a_month(
    repository: LearningRepository,
    catalog: list[dict[str, Any]],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    clock = _Clock(monkeypatch)
    met: set[str] = set()
    for _day in range(30):
        words = set(_words(_practise(repository, catalog)))
        assert words - met, "a day repeated only known words"
        met |= words
        clock.next_day()

    assert len(met) >= 30


def test_replayed_step_does_not_review_twice(
    repository: LearningRepository,
    catalog: list[dict[str, Any]],
) -> None:
    session = repository.practice_today(catalog=catalog)["session"]
    steps = session["plan"]["steps"]
    repository.submit_practice_step(
        session["id"], steps[0]["key"], {"idempotency_key": "meet-0001", "outcome": "completed"}
    )
    answer = {"idempotency_key": "recall-0001", "outcome": "completed", "is_correct": True}

    first = repository.submit_practice_step(session["id"], steps[1]["key"], answer)
    replay = repository.submit_practice_step(session["id"], steps[1]["key"], answer)

    assert first["xp_awarded"] > 0
    assert replay["duplicate"] is True
    assert len(repository.list_items()) == 1
    # The listening step on the same word can now attach its evidence to the saved item.
    listening = next(
        step for step in first["session"]["plan"]["steps"] if step["kind"] == "listening"
    )
    assert listening["concept"]["item_id"] == repository.list_items()[0]["id"]


def test_every_word_can_be_said_from_its_pointed_spelling(
    repository: LearningRepository,
    catalog: list[dict[str, Any]],
) -> None:
    audio = AudioService(
        Settings.from_env({"APP_DB_PATH": ":memory:", "DICTIONARY_DB_PATH": ":memory:"}),
        repository.database,
    )
    for concept in catalog:
        item = repository.get_or_create_dictionary_item(concept["dictionary_entry_id"], concept)
        result = audio.score(
            concept["hebrew_with_niqqud"], concept["hebrew_text"], item_id=item["id"]
        )
        assert result["score"] == 100, concept["hebrew_text"]
        assert result["linked_item_id"] == item["id"]

    with pytest.raises(ValueError, match="does not match"):
        audio.score("תודה", "תודה", item_id=repository.list_items()[0]["id"])


def test_choices_look_like_the_answer_and_never_share_its_meaning(
    catalog: list[dict[str, Any]],
) -> None:
    words = {str(concept["hebrew_text"]) for concept in catalog}
    for concept in catalog:
        choices = similar_words(concept, catalog)
        parts = set(concept["hebrew_text"].split())
        assert not any(parts & set(choice.split()) for choice in choices)
        assert len(choices) == len(set(choices)) == 3
        assert concept["hebrew_text"] not in choices
        assert set(choices) <= words
        meanings = {
            other["translation_en"] for other in catalog if other["hebrew_text"] in choices
        }
        assert concept["translation_en"] not in meanings


@pytest.mark.parametrize("minutes", [5, 10, 25, 45])
@pytest.mark.parametrize("mode", ["guided", "explorer", "experienced"])
def test_one_daily_practice_opens_the_chest_on_speaking_and_on_sentence_days(
    repository: LearningRepository,
    catalog: list[dict[str, Any]],
    monkeypatch: pytest.MonkeyPatch,
    minutes: int,
    mode: str,
) -> None:
    clock = _Clock(monkeypatch)
    repository.update_profile({"daily_minutes": minutes, "learner_mode": mode})
    skills = set()
    for _ in range(2):
        _practise(repository, catalog, miss_first=True)
        goals = repository.gamification_status()["daily_tasks"]
        assert all(task["done"] == task["target"] for task in goals["tasks"]), goals["tasks"]
        assert goals["opened"] is True
        skills.add(goals["tasks"][2]["key"])
        clock.next_day()
    assert skills == {"speaking", "production"}
