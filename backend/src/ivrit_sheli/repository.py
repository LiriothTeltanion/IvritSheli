"""
Module: learning repository
Purpose: Persist learner items and coordinate atomic review, mastery, XP, and achievement updates.
Author: Kevin "Lirioth" Cusnir
Date: 2026-07-15 | TZ: Asia/Jerusalem
Notes: Minimal deps; comments in ENGLISH; emojis sparingly.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import re
import sqlite3
from collections.abc import Mapping, Sequence
from dataclasses import asdict
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, cast
from uuid import uuid4
from zoneinfo import ZoneInfo

from ivrit_sheli.database import Database
from ivrit_sheli.fsrs_scheduler import FsrsMemory, PolicyDecision, schedule_with_policy
from ivrit_sheli.gamification import (
    ACHIEVEMENTS,
    CHESTS_TO_BIG_ONE,
    XPAction,
    chest_bonus,
    daily_tasks,
    evaluate_achievement_keys,
    level_progress,
    streak_bonus,
    word_level,
    xp_for_action,
)
from ivrit_sheli.hebrew_alphabet import (
    ALPHABET_CONTENT_REVISION,
    ALPHABET_CONTRACT_VERSION,
    ALPHABET_EDITORIAL_STATUS,
    BASE_ALPHABET,
    FINAL_FORMS,
    HEBREW_ALPHABET,
    AlphabetConflictError,
    alphabet_facts,
    alphabet_unit,
    build_alphabet_activity,
    public_alphabet_units,
    public_source_references,
)
from ivrit_sheli.learner_model import apply_feedback, reset_learner_model
from ivrit_sheli.learning_core import (
    CEFR_BANDS,
    CONTRACT_VERSION,
    CURRICULUM_TRACKS,
    EVIDENCE_KINDS,
    LEARNER_MODES,
    LESSON_PHASES,
    READING_EVIDENCE_THRESHOLD,
    READING_SUPPORT_LADDER,
    SKILL_DIMENSIONS,
    LearnerMode,
    LearningCoreConflictError,
    LessonPhase,
    ReadingSupport,
    activity_prompt_key,
    activity_rationale,
    apply_reading_evidence,
    build_activity_token,
    evidence_kind_for_activity,
    reading_evidence_to_advance,
    skill_for_activity,
    transition_phase,
)
from ivrit_sheli.local_learning_engine import (
    LocalLearningEngine,
    PracticeConflictError,
)
from ivrit_sheli.normalization import normalize_hebrew
from ivrit_sheli.personalization import MasteryState, focus_summary, update_mastery
from ivrit_sheli.recommendation import RecommendationCandidate, rank_candidates
from ivrit_sheli.rewards import (
    avatar_steps,
    avatar_threshold,
    reward_shelf,
    reward_threshold,
)
from ivrit_sheli.scheduler import ReviewPolicy, ReviewState, review_urgency

PRONUNCIATION_MASTERY_THRESHOLD = 70
# One full lesson loop is 7 attempts, so a single active session can easily
# exceed a small cap; 200 keeps replay/conflict protection durable across a
# long session while remaining a bounded table.
LEARNING_CORE_IDEMPOTENCY_RETENTION = 200
PRACTICE_TIMEZONE = ZoneInfo("Asia/Jerusalem")
REGISTRY_STATUSES = {"all", "active", "mastered", "needs_review"}
REGISTRY_DUE_FILTERS = {"all", "due", "upcoming"}
REGISTRY_SORTS = {
    "alphabetical",
    "due_asc",
    "last_activity_desc",
    "saved_asc",
    "saved_desc",
    "mastery_desc",
}
PORTABLE_EXPORT_FORMAT = "ivrit-sheli-export-v1"
PORTABLE_EXPORT_TABLES = (
    "profiles",
    "goals",
    "learning_items",
    "review_state",
    "attempts",
    "skill_mastery",
    "learning_core_state",
    "reading_support_state",
    "learning_core_attempts",
    "practice_sessions",
    "practice_step_events",
    "curriculum_progress",
    "alphabet_progress",
    "alphabet_attempts",
    "learning_feedback",
    "learner_model_state",
    "notification_preferences",
    "user_events",
    "xp_ledger",
    "unlocked_achievements",
    "missions",
    "audio_attempts",
)
MAX_PORTABLE_IMPORT_BYTES = 32 * 1024 * 1024
MAX_PORTABLE_IMPORT_ROWS = 250_000
PORTABLE_IMPORT_RESET_ONLY_TABLES = ("learning_core_idempotency",)


def _require_readable_dates(table: str, row: Mapping[str, Any]) -> None:
    """Refuse an imported row whose dates could not be read back later.

    Raises:
        ValueError: If a date column holds anything but an ISO 8601 date.
    """
    for column, value in row.items():
        if value is None or not column.endswith("_at"):
            continue
        try:
            datetime.fromisoformat(str(value))
        except ValueError as error:
            raise ValueError(
                f"Learner export table {table} contains an unreadable date in {column}"
            ) from error


def utc_now() -> datetime:
    """Return the current UTC timestamp.

    Returns:
        Timezone-aware datetime.

    Example:
        >>> utc_now().tzinfo is not None
        True
    """
    return datetime.now(timezone.utc)


def iso_now() -> str:
    """Return a compact UTC ISO timestamp.

    Returns:
        ISO timestamp.

    Example:
        >>> iso_now().endswith('+00:00')
        True
    """
    return utc_now().isoformat(timespec="seconds")


class LearningRepository:
    """High-level persistence API for the learning domain.

    Args:
        database: Initialized application database.
        review_scheduler: Spaced-repetition policy for reviews, `sm2` or `fsrs`.

    Example:
        >>> db = Database(Path(":memory:")); db.initialize()
        >>> repo = LearningRepository(db); repo.ensure_default_profile()
    """

    def __init__(self, database: Database, review_scheduler: ReviewPolicy = "sm2") -> None:
        self.database = database
        self.review_scheduler: ReviewPolicy = review_scheduler

    def ensure_default_profile(self, display_name: str = "Learner") -> None:
        """Create the single local profile and starter goals if absent.

        Args:
            display_name: Friendly local display name.

        Returns:
            None.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize()
            >>> LearningRepository(db).ensure_default_profile("Learner")
        """
        now = iso_now()
        with self.database.transaction() as connection:
            connection.execute(
                """
                INSERT OR IGNORE INTO profiles(
                    id, display_name, interface_language, hebrew_level,
                    daily_minutes, transliteration_mode, niqqud_mode,
                    weekly_rest_day, cloud_consent, created_at, updated_at
                ) VALUES(1, ?, 'en', 'A0', 10, 'hints', 'always', 5, 0, ?, ?)
                """,
                (display_name, now, now),
            )
            for goal_type, weight in (
                ("daily_life", 0.35),
                ("workplace", 0.30),
                ("speaking", 0.20),
                ("reading", 0.10),
                ("writing", 0.05),
            ):
                connection.execute(
                    """
                    INSERT OR IGNORE INTO goals(profile_id, goal_type, weight)
                    VALUES(1, ?, ?)
                    """,
                    (goal_type, weight),
                )

    def create_item(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Create a learning item and immediate review state.

        Args:
            payload: Item fields; `hebrew_text` is required.

        Returns:
            Created item record.

        Raises:
            ValueError: If Hebrew text is missing.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize()
            >>> repo = LearningRepository(db); repo.ensure_default_profile()
            >>> repo.create_item({"hebrew_text": "שלום"})["hebrew_text"]
            'שלום'
        """
        hebrew_text, normalized = self._validate_item_identity(payload)
        with self.database.transaction() as connection:
            item_id = self._create_item_in_transaction(
                connection,
                payload,
                hebrew_text=hebrew_text,
                normalized=normalized,
            )

        return self.get_item(item_id)

    def get_or_create_dictionary_item(
        self,
        entry_id: int,
        payload: dict[str, Any],
    ) -> dict[str, Any]:
        """Atomically link one exact dictionary entry to the learner collection."""
        if entry_id < 1:
            raise ValueError("entry_id must be positive")
        source_label = f"dictionary:{entry_id}"
        dictionary_payload = {
            **payload,
            "context_label": "dictionary",
            "source_label": source_label,
        }
        hebrew_text, normalized = self._validate_item_identity(dictionary_payload)
        with self.database.transaction() as connection:
            existing = self._saved_or_restored_item(connection, source_label)
            if existing is not None:
                item_id = int(existing["id"])
            else:
                item_id = self._create_item_in_transaction(
                    connection,
                    dictionary_payload,
                    hebrew_text=hebrew_text,
                    normalized=normalized,
                )
        return self.get_item(item_id)

    @staticmethod
    def _validate_item_identity(payload: dict[str, Any]) -> tuple[str, str]:
        """Validate and normalize the identity fields shared by item creation paths."""
        hebrew_text = str(payload.get("hebrew_text", "")).strip()
        if not hebrew_text:
            raise ValueError("hebrew_text is required")
        normalized = normalize_hebrew(hebrew_text)
        if not normalized:
            raise ValueError("hebrew_text must contain searchable text")
        return hebrew_text, normalized

    def _create_item_in_transaction(
        self,
        connection: sqlite3.Connection,
        payload: dict[str, Any],
        *,
        hebrew_text: str,
        normalized: str,
    ) -> int:
        """Insert one item and its coupled review/event/XP state in the active transaction."""
        now = iso_now()
        cursor = connection.execute(
            """
            INSERT INTO learning_items(
                hebrew_text, normalized_text, hebrew_with_niqqud,
                transliteration, translation_en, translation_es, item_type,
                root, binyan, grammatical_gender, register_label,
                context_label, source_label, personal_note, priority,
                created_at, updated_at
            ) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                hebrew_text,
                normalized,
                payload.get("hebrew_with_niqqud"),
                payload.get("transliteration"),
                payload.get("translation_en"),
                payload.get("translation_es"),
                payload.get("item_type", "phrase"),
                payload.get("root"),
                payload.get("binyan"),
                payload.get("grammatical_gender"),
                payload.get("register_label"),
                payload.get("context_label", "daily_life"),
                payload.get("source_label", "manual"),
                payload.get("personal_note"),
                max(0.0, min(1.0, float(payload.get("priority", 0.5)))),
                now,
                now,
            ),
        )
        item_id_raw = cursor.lastrowid
        if item_id_raw is None:
            raise sqlite3.DatabaseError("SQLite did not return a learning item ID")
        item_id = int(item_id_raw)
        connection.execute(
            "INSERT INTO review_state(item_id, due_at) VALUES(?, ?)",
            (item_id, now),
        )
        connection.execute(
            """
            INSERT INTO user_events(event_type, entity_type, entity_id, payload_json, created_at)
            VALUES('item_created', 'learning_item', ?, ?, ?)
            """,
            (
                str(item_id),
                json.dumps({"context": payload.get("context_label", "daily_life")}),
                now,
            ),
        )
        self._award_xp(connection, XPAction.NEW_CAPTURE, "learning_item", str(item_id))
        # Achievements should react to the behavior that satisfies them, not a later review.
        self._unlock_achievements(connection, now)
        return item_id

    @staticmethod
    def _saved_or_restored_item(connection: Any, source_label: str) -> Any:
        """Find a saved word by source, bringing back one the learner had removed.

        A restored word keeps its reviews and mastery, and never earns its first points twice.
        """
        row = connection.execute(
            """
            SELECT id, archived_at
            FROM learning_items
            WHERE source_label = ?
            ORDER BY archived_at IS NOT NULL, id
            LIMIT 1
            """,
            (source_label,),
        ).fetchone()
        if row is not None and row["archived_at"] is not None:
            connection.execute(
                "UPDATE learning_items SET archived_at = NULL, updated_at = ? WHERE id = ?",
                (iso_now(), int(row["id"])),
            )
        return row

    def set_item_removed(self, item_id: int, removed: bool) -> dict[str, Any]:
        """Take a saved word out of the learner's list, or put it back.

        The row stays, so an undo returns the word with its reviews and mastery intact.

        Raises:
            KeyError: If the item does not exist.
        """
        now = iso_now()
        with self.database.transaction() as connection:
            changed = connection.execute(
                "UPDATE learning_items SET archived_at = ?, updated_at = ? WHERE id = ?",
                (now if removed else None, now, item_id),
            )
            if changed.rowcount != 1:
                raise KeyError(f"Learning item not found: {item_id}")
        return self.get_item(item_id)

    def get_item(self, item_id: int) -> dict[str, Any]:
        """Retrieve one learning item.

        Args:
            item_id: Item identifier.

        Returns:
            Item dictionary.

        Raises:
            KeyError: If the item does not exist.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); item = repo.create_item({"hebrew_text": "כן"})
            >>> repo.get_item(item["id"])["hebrew_text"]
            'כן'
        """
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            row = connection.execute(
                "SELECT * FROM learning_items WHERE id = ?", (item_id,)
            ).fetchone()
            if row is None:
                raise KeyError(f"Learning item {item_id} not found")
            return dict(row)
        finally:
            if should_close:
                connection.close()

    def list_items(self, limit: int = 100, query: str = "") -> list[dict[str, Any]]:
        """List active learning items with optional normalized search.

        Args:
            limit: Maximum rows.
            query: Optional Hebrew or translation query.

        Returns:
            Item dictionaries.

        Raises:
            ValueError: If limit is outside 1–500.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); len(repo.list_items())
            0
        """
        if not 1 <= limit <= 500:
            raise ValueError("limit must be between 1 and 500")
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            if query.strip():
                normalized = f"%{normalize_hebrew(query)}%"
                raw = f"%{query.strip()}%"
                rows = connection.execute(
                    """
                    SELECT * FROM learning_items
                    WHERE archived_at IS NULL
                      AND (normalized_text LIKE ? OR translation_en LIKE ? OR translation_es LIKE ?)
                    ORDER BY priority DESC, created_at DESC
                    LIMIT ?
                    """,
                    (normalized, raw, raw, limit),
                ).fetchall()
            else:
                rows = connection.execute(
                    """
                    SELECT * FROM learning_items
                    WHERE archived_at IS NULL
                    ORDER BY priority DESC, created_at DESC
                    LIMIT ?
                    """,
                    (limit,),
                ).fetchall()
            return [dict(row) for row in rows]
        finally:
            if should_close:
                connection.close()

    def registry_items(
        self,
        *,
        limit: int = 200,
        offset: int = 0,
        query: str = "",
        status: str = "all",
        due: str = "all",
        sort: str = "last_activity_desc",
    ) -> dict[str, Any]:
        """Return the learner's active vocabulary with review and mastery context.

        Registry labels are derived only from stored learning signals. An item that is due is
        ``needs_review``. A non-due item is ``mastered`` after five successful repetitions, a
        two-week interval, and at least 65% mastery in two modalities; all others stay ``active``.
        """
        if not 1 <= limit <= 500:
            raise ValueError("limit must be between 1 and 500")
        if offset < 0:
            raise ValueError("offset must be zero or greater")
        if status not in REGISTRY_STATUSES:
            raise ValueError("status must be all, active, mastered, or needs_review")
        if due not in REGISTRY_DUE_FILTERS:
            raise ValueError("due must be all, due, or upcoming")
        if sort not in REGISTRY_SORTS:
            raise ValueError(
                "sort must be alphabetical, due_asc, last_activity_desc, saved_asc, "
                "saved_desc, or mastery_desc"
            )

        now = iso_now()
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            parameters: dict[str, Any] = {"now": now}
            search_clause = ""
            if query.strip():
                parameters.update(
                    {
                        "normalized_query": f"%{normalize_hebrew(query)}%",
                        "raw_query": f"%{query.strip().lower()}%",
                    }
                )
                search_clause = """
                    AND (
                        i.normalized_text LIKE :normalized_query
                        OR lower(COALESCE(i.translation_en, '')) LIKE :raw_query
                        OR lower(COALESCE(i.translation_es, '')) LIKE :raw_query
                        OR lower(COALESCE(i.transliteration, '')) LIKE :raw_query
                        OR lower(COALESCE(i.root, '')) LIKE :raw_query
                    )
                """

            registry_cte = f"""
                WITH attempt_stats AS (
                    SELECT item_id, COUNT(*) AS review_count, MAX(created_at) AS last_attempt_at
                    FROM attempts
                    GROUP BY item_id
                ),
                registry_rows AS (
                    SELECT i.*, r.interval_days, r.ease_factor, r.repetitions, r.lapses,
                           r.due_at, r.last_reviewed_at,
                           COALESCE(a.review_count, 0) AS review_count,
                           a.last_attempt_at,
                           COALESCE(m.recognition, 0) AS mastery_recognition,
                           COALESCE(m.production, 0) AS mastery_production,
                           COALESCE(m.listening, 0) AS mastery_listening,
                           COALESCE(m.speaking, 0) AS mastery_speaking,
                           COALESCE(m.observations, 0) AS mastery_observations,
                           m.updated_at AS mastery_updated_at,
                           CASE
                               WHEN r.due_at <= :now THEN 'needs_review'
                               WHEN r.repetitions >= 5
                                    AND r.interval_days >= 14
                                    AND (
                                        CASE WHEN COALESCE(m.recognition, 0) >= 0.65 THEN 1 ELSE 0 END
                                        + CASE WHEN COALESCE(m.production, 0) >= 0.65 THEN 1 ELSE 0 END
                                        + CASE WHEN COALESCE(m.listening, 0) >= 0.65 THEN 1 ELSE 0 END
                                        + CASE WHEN COALESCE(m.speaking, 0) >= 0.65 THEN 1 ELSE 0 END
                                    ) >= 2
                               THEN 'mastered'
                               ELSE 'active'
                           END AS _registry_status,
                           CASE WHEN r.due_at <= :now THEN 'due' ELSE 'upcoming' END
                               AS _registry_due_state,
                           MAX(
                               COALESCE(a.last_attempt_at, ''),
                               COALESCE(r.last_reviewed_at, ''),
                               COALESCE(m.updated_at, ''),
                               i.created_at
                           ) AS _registry_last_activity,
                           MAX(
                               COALESCE(m.recognition, 0),
                               COALESCE(m.production, 0),
                               COALESCE(m.listening, 0),
                               COALESCE(m.speaking, 0)
                           ) AS _registry_mastery_score
                    FROM learning_items i
                    JOIN review_state r ON r.item_id = i.id
                    LEFT JOIN attempt_stats a ON a.item_id = i.id
                    LEFT JOIN skill_mastery m ON m.concept_key = 'item:' || i.id
                    WHERE i.archived_at IS NULL
                    {search_clause}
                )
            """
            filters: list[str] = []
            if status != "all":
                filters.append("_registry_status = :status")
                parameters["status"] = status
            if due != "all":
                filters.append("_registry_due_state = :due")
                parameters["due"] = due
            where_clause = f"WHERE {' AND '.join(filters)}" if filters else ""
            summary_where_clause = (
                "WHERE _registry_due_state = :due" if due != "all" else ""
            )
            order_clause = {
                "alphabetical": "normalized_text ASC, id ASC",
                "due_asc": "due_at ASC, id ASC",
                "saved_asc": "created_at ASC, id ASC",
                "saved_desc": "created_at DESC, id DESC",
                "mastery_desc": (
                    "_registry_mastery_score DESC, _registry_last_activity DESC, id DESC"
                ),
                "last_activity_desc": "_registry_last_activity DESC, id DESC",
            }[sort]

            summary_rows = connection.execute(
                f"""
                {registry_cte}
                SELECT _registry_status AS status, COUNT(*) AS count
                FROM registry_rows
                {summary_where_clause}
                GROUP BY _registry_status
                """,
                parameters,
            ).fetchall()
            summary = {"active": 0, "mastered": 0, "needs_review": 0}
            summary.update({str(row["status"]): int(row["count"]) for row in summary_rows})

            total = int(
                connection.execute(
                    f"""
                    {registry_cte}
                    SELECT COUNT(*)
                    FROM registry_rows
                    {where_clause}
                    """,
                    parameters,
                ).fetchone()[0]
            )
            page_parameters = {**parameters, "limit": limit, "offset": offset}
            rows = connection.execute(
                f"""
                {registry_cte}
                SELECT *
                FROM registry_rows
                {where_clause}
                ORDER BY {order_clause}
                LIMIT :limit OFFSET :offset
                """,
                page_parameters,
            ).fetchall()
            records = [self._registry_record(dict(row), now) for row in rows]
            next_offset = offset + len(records)
            has_more = next_offset < total
            return {
                "items": records,
                "total": total,
                "summary": summary,
                "offset": offset,
                "limit": limit,
                "has_more": has_more,
                "next_offset": next_offset if has_more else None,
            }
        finally:
            if should_close:
                connection.close()

    def learning_states_for_sources(
        self,
        source_labels: list[str],
    ) -> dict[str, dict[str, Any]]:
        """Return active item state keyed by exact dictionary source identity."""
        sources = sorted({source.strip() for source in source_labels if source.strip()})
        if not sources:
            return {}
        placeholders = ", ".join("?" for _ in sources)
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            rows = connection.execute(
                f"""
                SELECT i.*, r.interval_days, r.ease_factor, r.repetitions, r.lapses,
                       r.due_at, r.last_reviewed_at, 0 AS review_count,
                       NULL AS last_attempt_at,
                       COALESCE(m.recognition, 0) AS mastery_recognition,
                       COALESCE(m.production, 0) AS mastery_production,
                       COALESCE(m.listening, 0) AS mastery_listening,
                       COALESCE(m.speaking, 0) AS mastery_speaking,
                       COALESCE(m.observations, 0) AS mastery_observations,
                       m.updated_at AS mastery_updated_at,
                       COALESCE(x.earned, 0) AS word_xp
                FROM learning_items i
                JOIN review_state r ON r.item_id = i.id
                LEFT JOIN skill_mastery m ON m.concept_key = 'item:' || i.id
                LEFT JOIN (
                    SELECT source_id, SUM(amount) AS earned FROM xp_ledger
                    WHERE source_type IN ('attempt', 'learning_item') GROUP BY source_id
                ) x ON x.source_id = CAST(i.id AS TEXT)
                WHERE i.archived_at IS NULL AND i.source_label IN ({placeholders})
                ORDER BY i.created_at
                """,
                sources,
            ).fetchall()
            now = iso_now()
            states: dict[str, dict[str, Any]] = {}
            for row in rows:
                record = self._registry_record(dict(row), now)
                states.setdefault(
                    str(row["source_label"]),
                    {
                        "item_id": record["id"],
                        "status": record["status"],
                        "due_state": record["due_state"],
                        "xp": int(row["word_xp"]),
                    },
                )
            return states
        finally:
            if should_close:
                connection.close()

    @staticmethod
    def _registry_record(row: dict[str, Any], now: str) -> dict[str, Any]:
        """Convert one joined database row into a stable registry contract."""
        computed_status = row.pop("_registry_status", None)
        computed_due_state = row.pop("_registry_due_state", None)
        computed_last_activity = row.pop("_registry_last_activity", None)
        row.pop("_registry_mastery_score", None)
        modalities = {
            "recognition": round(float(row.pop("mastery_recognition", 0)), 4),
            "production": round(float(row.pop("mastery_production", 0)), 4),
            "listening": round(float(row.pop("mastery_listening", 0)), 4),
            "speaking": round(float(row.pop("mastery_speaking", 0)), 4),
        }
        observations = int(row.pop("mastery_observations", 0))
        mastery_updated_at = row.pop("mastery_updated_at", None)
        last_attempt_at = row.pop("last_attempt_at", None)
        is_due = str(row["due_at"]) <= now
        strong_modalities = sum(value >= 0.65 for value in modalities.values())
        mastered = (
            not is_due
            and int(row["repetitions"]) >= 5
            and float(row["interval_days"]) >= 14
            and strong_modalities >= 2
        )
        if computed_status is not None:
            registry_status = str(computed_status)
        elif is_due:
            registry_status = "needs_review"
        elif mastered:
            registry_status = "mastered"
        else:
            registry_status = "active"
        due_state = (
            str(computed_due_state)
            if computed_due_state is not None
            else "due"
            if is_due
            else "upcoming"
        )
        # Application timestamps use canonical ISO-8601 UTC, so lexical max is chronological.
        last_activity_at = (
            str(computed_last_activity)
            if computed_last_activity
            else max(
                str(value)
                for value in (
                    last_attempt_at,
                    row.get("last_reviewed_at"),
                    mastery_updated_at,
                    row["created_at"],
                )
                if value
            )
        )
        row.update(
            {
                "status": registry_status,
                "due_state": due_state,
                "review_count": int(row["review_count"]),
                "saved_at": row["created_at"],
                "last_activity_at": last_activity_at,
                "mastery": {**modalities, "observations": observations},
            }
        )
        return row

    def next_reviews(self, limit: int = 10) -> list[dict[str, Any]]:
        """Return reviews that are due now in priority order.

        Args:
            limit: Maximum review count.

        Returns:
            Item and review-state records.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); repo.create_item({"hebrew_text": "כן"})
            >>> len(repo.next_reviews())
            1
        """
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            rows = connection.execute(
                """
                SELECT i.*, r.interval_days, r.ease_factor, r.repetitions,
                       r.lapses, r.due_at, r.last_reviewed_at
                FROM review_state r
                JOIN learning_items i ON i.id = r.item_id
                WHERE i.archived_at IS NULL
                  AND r.due_at <= ?
                ORDER BY r.due_at ASC, i.priority DESC
                LIMIT ?
                """,
                (iso_now(), limit),
            ).fetchall()
            return [dict(row) for row in rows]
        finally:
            if should_close:
                connection.close()

    def learning_core_state(self) -> dict[str, Any]:
        """Return the stable v2.6 curriculum, skill, and current-journey state."""
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            payload, _item = self._learning_core_read_model(connection)
            return payload
        finally:
            if should_close:
                connection.close()

    def next_learning_core_activity(self) -> dict[str, Any]:
        """Return one explainable activity without mutating learner state."""
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            state_payload, item = self._learning_core_read_model(connection)
            activity = self._learning_core_activity(state_payload, item)
            return {
                "contract_version": CONTRACT_VERSION,
                "available": bool(activity and activity["can_submit"]),
                "activity": activity,
                "state": state_payload["state"],
            }
        finally:
            if should_close:
                connection.close()

    def curriculum_path(self) -> dict[str, Any]:
        """Return the deterministic curriculum path with persisted lesson progress."""
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            profile_row = connection.execute(
                "SELECT cefr_band, learner_mode FROM profiles WHERE id = 1"
            ).fetchone()
            if profile_row is None:
                raise KeyError("Local profile is not initialized")
            progress_rows = connection.execute(
                "SELECT * FROM curriculum_progress ORDER BY lesson_key"
            ).fetchall()
            available_concepts = int(
                connection.execute(
                    "SELECT COUNT(*) FROM learning_items WHERE archived_at IS NULL"
                ).fetchone()[0]
            )
            return LocalLearningEngine().curriculum_path(
                dict(profile_row),
                {str(row["lesson_key"]): dict(row) for row in progress_rows},
                available_concepts=available_concepts,
                alphabet_summary=self._alphabet_summary(connection),
            )
        finally:
            if should_close:
                connection.close()

    def alphabet_catalog(
        self,
        letter_key: str | None = None,
        *,
        can_save: bool = True,
    ) -> dict[str, Any]:
        """Return the reviewed alphabet, persisted progress, and one safe activity."""
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            profile = connection.execute(
                "SELECT cefr_band, learner_mode FROM profiles WHERE id = 1"
            ).fetchone()
            if profile is None:
                raise KeyError("Local profile is not initialized")
            summary = self._alphabet_summary(connection, include_by_key=True)
            selected_key = (
                alphabet_unit(letter_key).key
                if letter_key is not None
                else str(summary["recommended_key"])
            )
            activity = self._alphabet_activity(
                connection,
                selected_key,
                can_submit=can_save,
            )
            return {
                "contract_version": ALPHABET_CONTRACT_VERSION,
                "content_revision": ALPHABET_CONTENT_REVISION,
                "editorial_status": ALPHABET_EDITORIAL_STATUS,
                "source_refs": public_source_references(),
                "facts": alphabet_facts(),
                "profile": {
                    "cefr_band": str(profile["cefr_band"]),
                    "learner_mode": str(profile["learner_mode"]),
                },
                "units": public_alphabet_units(),
                "progress": {
                    "can_save": can_save,
                    "persistence": "persisted" if can_save else "read_only_preview",
                    **summary,
                },
                "recommended_key": summary["recommended_key"],
                "next_activity": activity,
            }
        finally:
            if should_close:
                connection.close()

    def submit_alphabet_attempt(
        self,
        letter_key: str,
        payload: dict[str, Any],
    ) -> dict[str, Any]:
        """Persist one server-graded alphabet attempt with replay protection."""
        unit = alphabet_unit(letter_key)
        activity_token = str(payload.get("activity_token", "")).strip()
        idempotency_key = str(payload.get("idempotency_key", "")).strip()
        answer_key = str(payload.get("answer_key", "")).strip().casefold()
        confidence = int(payload.get("confidence", 3))
        response_ms = int(payload.get("response_ms", 0))
        hints_used = int(payload.get("hints_used", 0))
        if len(activity_token) != 64 or any(
            character not in "0123456789abcdef" for character in activity_token
        ):
            raise ValueError("activity_token must be 64 lowercase hexadecimal characters")
        if not 8 <= len(idempotency_key) <= 128 or any(
            not (character.isascii() and (character.isalnum() or character in "._:-"))
            for character in idempotency_key
        ):
            raise ValueError(
                "idempotency_key must be 8-128 ASCII letters, numbers, dots, "
                "underscores, colons, or hyphens"
            )
        if not answer_key or len(answer_key) > 64:
            raise ValueError("answer_key must identify one offered alphabet option")
        if not 1 <= confidence <= 5:
            raise ValueError("confidence must be between 1 and 5")
        if not 0 <= response_ms <= 3_600_000:
            raise ValueError("response_ms must be between 0 and 3600000")
        if not 0 <= hints_used <= 100:
            raise ValueError("hints_used must be between 0 and 100")

        normalized_payload = {
            "letter_key": unit.key,
            "activity_token": activity_token,
            "answer_key": answer_key,
            "confidence": confidence,
            "response_ms": response_ms,
            "hints_used": hints_used,
        }
        request_hash = hashlib.sha256(
            json.dumps(
                normalized_payload,
                ensure_ascii=False,
                sort_keys=True,
                separators=(",", ":"),
            ).encode("utf-8")
        ).hexdigest()

        with self.database.transaction() as connection:
            duplicate = connection.execute(
                """
                SELECT request_hash, response_json
                FROM alphabet_attempts
                WHERE idempotency_key = ?
                """,
                (idempotency_key,),
            ).fetchone()
            if duplicate is not None:
                if not hmac.compare_digest(str(duplicate["request_hash"]), request_hash):
                    raise AlphabetConflictError(
                        "The idempotency key was already used for different alphabet evidence."
                    )
                stored = json.loads(str(duplicate["response_json"]))
                if not isinstance(stored, dict):
                    raise sqlite3.DatabaseError(
                        "Stored alphabet idempotency response is invalid"
                    )
                return self._alphabet_replay_response(connection, stored)

            current_activity = self._alphabet_activity(
                connection,
                unit.key,
                can_submit=True,
            )
            expected_token = str(current_activity["activity_token"])
            if not hmac.compare_digest(expected_token, activity_token):
                raise AlphabetConflictError(
                    "This alphabet activity is stale; refresh it before submitting."
                )
            option_keys = {
                str(option["key"])
                for option in current_activity["options"]
                if isinstance(option, dict)
            }
            if answer_key not in option_keys:
                raise ValueError("answer_key was not one of the offered alphabet options")

            progress = self._alphabet_progress_row(connection, unit.key)
            exercise_type = str(current_activity["exercise_type"])
            is_correct = answer_key == unit.key
            prior_success = connection.execute(
                """
                SELECT 1
                FROM alphabet_attempts
                WHERE letter_key = ? AND exercise_type = ? AND is_correct = 1
                LIMIT 1
                """,
                (unit.key, exercise_type),
            ).fetchone()
            now = iso_now()
            recognition_successes = int(progress["recognition_successes"])
            sound_successes = int(progress["sound_successes"])
            word_successes = int(progress["word_successes"])
            total_failures = int(progress["total_failures"])
            if is_correct:
                if exercise_type in {
                    "letter_recognition",
                    "final_form_pair",
                    "review",
                }:
                    recognition_successes += 1
                elif exercise_type == "sound_choice":
                    sound_successes += 1
                elif exercise_type == "word_spotting":
                    word_successes += 1
            else:
                total_failures += 1

            first_practiced_at = progress["first_practiced_at"]
            if is_correct and first_practiced_at is None:
                first_practiced_at = now
            previously_practiced = int(progress["review_count"]) > 0
            requirements_met = (
                recognition_successes >= 2
                and sound_successes >= 2
                and word_successes >= 1
            )
            cross_day_review = bool(
                first_practiced_at
                and datetime.fromisoformat(str(first_practiced_at))
                .astimezone(PRACTICE_TIMEZONE)
                .date()
                < datetime.now(PRACTICE_TIMEZONE).date()
            )
            previous_stage = str(progress["stage"])
            if requirements_met and cross_day_review and is_correct:
                stage = "mastered"
            elif is_correct:
                stage = "practiced"
            elif previous_stage == "mastered":
                stage = "practiced"
            elif previous_stage == "practiced":
                stage = previous_stage
            else:
                stage = "learning" if previously_practiced or not is_correct else "new"
            next_review_at = (
                (utc_now() + timedelta(days=7 if stage == "mastered" else 1)).isoformat(
                    timespec="seconds"
                )
                if is_correct
                else now
            )
            revision = int(progress["revision"]) + 1
            connection.execute(
                """
                INSERT INTO alphabet_progress(
                    letter_key, stage, recognition_successes, sound_successes,
                    word_successes, total_failures, review_count,
                    first_practiced_at, last_practiced_at, next_review_at,
                    revision, updated_at
                ) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(letter_key) DO UPDATE SET
                    stage = excluded.stage,
                    recognition_successes = excluded.recognition_successes,
                    sound_successes = excluded.sound_successes,
                    word_successes = excluded.word_successes,
                    total_failures = excluded.total_failures,
                    review_count = excluded.review_count,
                    first_practiced_at = excluded.first_practiced_at,
                    last_practiced_at = excluded.last_practiced_at,
                    next_review_at = excluded.next_review_at,
                    revision = excluded.revision,
                    updated_at = excluded.updated_at
                """,
                (
                    unit.key,
                    stage,
                    recognition_successes,
                    sound_successes,
                    word_successes,
                    total_failures,
                    int(progress["review_count"]) + 1,
                    first_practiced_at,
                    now,
                    next_review_at,
                    revision,
                    now,
                ),
            )
            cursor = connection.execute(
                """
                INSERT INTO alphabet_attempts(
                    letter_key, exercise_type, prompt_key, answer_key, is_correct,
                    confidence, response_ms, hints_used, idempotency_key,
                    request_hash, activity_token, response_json, created_at
                ) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '{}', ?)
                """,
                (
                    unit.key,
                    exercise_type,
                    current_activity["prompt_key"],
                    answer_key,
                    int(is_correct),
                    confidence,
                    response_ms,
                    hints_used,
                    idempotency_key,
                    request_hash,
                    activity_token,
                    now,
                ),
            )
            attempt_id_raw = cursor.lastrowid
            if attempt_id_raw is None:
                raise sqlite3.DatabaseError("SQLite did not return an alphabet attempt ID")
            attempt_id = int(attempt_id_raw)
            xp_awarded = 0
            if is_correct and prior_success is None:
                xp_awarded = self._award_xp(
                    connection,
                    XPAction.ALPHABET_PRACTICE,
                    "alphabet_attempt",
                    str(attempt_id),
                )
            unlocked = self._unlock_achievements(connection, now) if is_correct else []
            updated_summary = self._alphabet_summary(connection, include_by_key=True)
            next_letter_key = str(updated_summary["recommended_key"])
            replay_facts = {
                "contract_version": ALPHABET_CONTRACT_VERSION,
                "attempt_id": attempt_id,
                "letter_key": unit.key,
                "exercise_type": exercise_type,
                "is_correct": is_correct,
                "expected_key": unit.key,
                "saved": True,
                "xp_awarded": xp_awarded,
                "achievements_unlocked": [
                    {
                        "key": achievement.key,
                        "title": {
                            "en": achievement.title_en,
                            "es": achievement.title_es,
                            "he": achievement.title_he,
                        },
                    }
                    for achievement in unlocked
                ],
            }
            response = {
                **replay_facts,
                "idempotent_replay": False,
                "letter_progress": updated_summary["by_key"][unit.key],
                "progress": {
                    "can_save": True,
                    "persistence": "persisted",
                    **updated_summary,
                },
                "next_activity": self._alphabet_activity(
                    connection,
                    next_letter_key,
                    can_submit=True,
                ),
            }
            connection.execute(
                "UPDATE alphabet_attempts SET response_json = ? WHERE id = ?",
                (
                    json.dumps(
                        replay_facts,
                        ensure_ascii=False,
                        sort_keys=True,
                        separators=(",", ":"),
                    ),
                    attempt_id,
                ),
            )
            return response

    def _alphabet_replay_response(
        self,
        connection: sqlite3.Connection,
        stored: dict[str, Any],
    ) -> dict[str, Any]:
        """Combine immutable attempt facts with current compact learner state."""
        fact_keys = (
            "contract_version",
            "attempt_id",
            "letter_key",
            "exercise_type",
            "is_correct",
            "expected_key",
            "saved",
            "xp_awarded",
            "achievements_unlocked",
        )
        if any(key not in stored for key in fact_keys):
            raise sqlite3.DatabaseError(
                "Stored alphabet idempotency facts are incomplete"
            )
        letter_key = alphabet_unit(str(stored["letter_key"])).key
        current_summary = self._alphabet_summary(connection, include_by_key=True)
        next_letter_key = str(current_summary["recommended_key"])
        return {
            **{key: stored[key] for key in fact_keys},
            "idempotent_replay": True,
            "letter_progress": current_summary["by_key"][letter_key],
            "progress": {
                "can_save": True,
                "persistence": "persisted",
                **current_summary,
            },
            "next_activity": self._alphabet_activity(
                connection,
                next_letter_key,
                can_submit=True,
            ),
        }

    @staticmethod
    def _alphabet_progress_row(
        connection: sqlite3.Connection,
        letter_key: str,
    ) -> dict[str, Any]:
        """Return stored counters or a non-persisted zero-value row."""
        row = connection.execute(
            "SELECT * FROM alphabet_progress WHERE letter_key = ?",
            (letter_key,),
        ).fetchone()
        if row is not None:
            return dict(row)
        return {
            "letter_key": letter_key,
            "stage": "new",
            "recognition_successes": 0,
            "sound_successes": 0,
            "word_successes": 0,
            "total_failures": 0,
            "review_count": 0,
            "first_practiced_at": None,
            "last_practiced_at": None,
            "next_review_at": None,
            "revision": 0,
            "updated_at": None,
        }

    def _alphabet_activity(
        self,
        connection: sqlite3.Connection,
        letter_key: str,
        *,
        can_submit: bool,
    ) -> dict[str, Any]:
        """Build one reconstructable activity and its SHA-256 concurrency token."""
        progress = self._alphabet_progress_row(connection, letter_key)
        activity = build_alphabet_activity(letter_key, progress)
        token_payload = {
            "contract_version": ALPHABET_CONTRACT_VERSION,
            "letter_key": activity["letter_key"],
            "exercise_type": activity["exercise_type"],
            "prompt_key": activity["prompt_key"],
            "sound_key": activity.get("sound_key"),
            "option_keys": [
                option["key"]
                for option in activity["options"]
                if isinstance(option, dict)
            ],
            "revision": int(progress["revision"]),
        }
        token = hashlib.sha256(
            json.dumps(
                token_payload,
                ensure_ascii=False,
                sort_keys=True,
                separators=(",", ":"),
            ).encode("utf-8")
        ).hexdigest()
        return {
            **activity,
            "activity_token": token,
            "token_kind": "sha256_concurrency_token",
            "can_submit": can_submit,
        }

    def _alphabet_summary(
        self,
        connection: sqlite3.Connection,
        *,
        include_by_key: bool = False,
    ) -> dict[str, Any]:
        """Summarize real alphabet evidence without converting XP into mastery."""
        stored_rows = {
            str(row["letter_key"]): dict(row)
            for row in connection.execute(
                "SELECT * FROM alphabet_progress ORDER BY updated_at DESC"
            ).fetchall()
            if str(row["letter_key"]) in {unit.key for unit in HEBREW_ALPHABET}
        }
        by_key = {
            unit.key: self._alphabet_progress_row(connection, unit.key)
            for unit in HEBREW_ALPHABET
        }
        practiced_keys = {
            key
            for key, progress in by_key.items()
            if progress["stage"] in {"practiced", "mastered"}
        }
        mastered_keys = {
            key for key, progress in by_key.items() if progress["stage"] == "mastered"
        }
        total_attempts = sum(int(progress["review_count"]) for progress in by_key.values())
        correct_attempts_row = connection.execute(
            """
            SELECT COUNT(*)
            FROM alphabet_attempts
            WHERE is_correct = 1 AND letter_key IN (
                SELECT letter_key FROM alphabet_progress
            )
            """
        ).fetchone()
        correct_attempts = int(correct_attempts_row[0] if correct_attempts_row else 0)
        now = iso_now()
        due_started = [
            unit
            for unit in HEBREW_ALPHABET
            if (
                unit.key in stored_rows
                and (
                    stored_rows[unit.key]["next_review_at"] is None
                    or str(stored_rows[unit.key]["next_review_at"]) <= now
                )
            )
        ]
        new_units = [unit for unit in HEBREW_ALPHABET if unit.key not in stored_rows]
        remaining = [
            unit
            for unit in HEBREW_ALPHABET
            if by_key[unit.key]["stage"] != "mastered"
        ]
        recommended_unit = (
            min(
                due_started,
                key=lambda unit: (
                    str(by_key[unit.key]["next_review_at"] or ""),
                    int(by_key[unit.key]["review_count"]),
                    unit.order,
                ),
            )
            if due_started
            else (
                new_units[0]
                if new_units
                else (
                    min(
                        remaining,
                        key=lambda unit: (
                            str(by_key[unit.key]["next_review_at"] or ""),
                            unit.order,
                        ),
                    )
                    if remaining
                    else HEBREW_ALPHABET[0]
                )
            )
        )
        public_recommended = recommended_unit.to_dict()
        summary: dict[str, Any] = {
            "base_letters": len(BASE_ALPHABET),
            "final_forms": len(FINAL_FORMS),
            "total_forms": len(HEBREW_ALPHABET),
            "practiced_units": len(practiced_keys),
            "mastered_units": len(mastered_keys),
            "completion_percent": round(
                len(practiced_keys) / len(HEBREW_ALPHABET) * 100
            ),
            "practiced_base_letters": sum(
                unit.key in practiced_keys for unit in BASE_ALPHABET
            ),
            "practiced_final_forms": sum(
                unit.key in practiced_keys for unit in FINAL_FORMS
            ),
            "total_attempts": total_attempts,
            "correct_attempts": correct_attempts,
            "accuracy": (
                round(correct_attempts / total_attempts, 4)
                if total_attempts
                else 0.0
            ),
            "last_practiced_at": max(
                (
                    str(progress["last_practiced_at"])
                    for progress in by_key.values()
                    if progress["last_practiced_at"] is not None
                ),
                default=None,
            ),
            "recommended_key": recommended_unit.key,
            "recommended": {
                key: public_recommended[key]
                for key in (
                    "key",
                    "letter",
                    "name",
                    "name_niqqud",
                    "example",
                )
            },
        }
        if include_by_key:
            summary["by_key"] = by_key
        return summary

    def practice_today(
        self,
        persist: bool = True,
        catalog: Sequence[Mapping[str, Any]] = (),
    ) -> dict[str, Any]:
        """Return or create today's resumable practice plan.

        `persist=False` is reserved for the read-only public demo. It returns the same
        deterministic starter plan without changing tenant state. `catalog` holds the
        reviewed concepts a new plan may introduce; a plan already saved today is kept.
        """
        local_date = datetime.now(PRACTICE_TIMEZONE).date().isoformat()
        if not persist:
            connection = self.database.connect()
            should_close = str(self.database.path) != ":memory:"
            try:
                plan = self._build_practice_plan(connection, catalog)
                return {
                    "session": {
                        "id": f"demo-{local_date}",
                        "local_date": local_date,
                        "status": "preview",
                        "current_step": 0,
                        "current_step_key": plan["steps"][0]["key"],
                        "plan": plan,
                        "events": [],
                        "daily_goal": {
                            "target": 5,
                            "completed": 0,
                            "achieved": False,
                        },
                        "summary": None,
                        "persisted": False,
                    }
                }
            finally:
                if should_close:
                    connection.close()

        with self.database.transaction() as connection:
            session = connection.execute(
                """
                SELECT * FROM practice_sessions
                WHERE profile_id = 1 AND local_date = ?
                """,
                (local_date,),
            ).fetchone()
            if session is None:
                now = iso_now()
                session_id = uuid4().hex
                plan = self._build_practice_plan(connection, catalog)
                connection.execute(
                    """
                    INSERT INTO practice_sessions(
                        id, profile_id, local_date, plan_json, current_step,
                        status, created_at, updated_at
                    ) VALUES(?, 1, ?, ?, 0, 'active', ?, ?)
                    """,
                    (
                        session_id,
                        local_date,
                        json.dumps(
                            plan,
                            ensure_ascii=False,
                            sort_keys=True,
                            separators=(",", ":"),
                        ),
                        now,
                        now,
                    ),
                )
                session = connection.execute(
                    "SELECT * FROM practice_sessions WHERE id = ?",
                    (session_id,),
                ).fetchone()
            if session is None:  # pragma: no cover - defensive SQLite boundary
                raise sqlite3.DatabaseError("SQLite did not return the practice session")
            return {"session": self._practice_session_payload(connection, session)}

    def submit_practice_step(
        self,
        session_id: str,
        step_key: str,
        payload: dict[str, Any],
    ) -> dict[str, Any]:
        """Persist one current practice step with replay-safe idempotency."""
        clean_session_id = session_id.strip()
        clean_step_key = step_key.strip()
        idempotency_key = str(payload.get("idempotency_key", "")).strip()
        outcome = str(payload.get("outcome", "")).strip()
        if not clean_session_id or len(clean_session_id) > 128:
            raise ValueError("session_id must be between 1 and 128 characters")
        if not clean_step_key or len(clean_step_key) > 128:
            raise ValueError("step_key must be between 1 and 128 characters")
        if not 8 <= len(idempotency_key) <= 128 or any(
            not (character.isascii() and (character.isalnum() or character in "._:-"))
            for character in idempotency_key
        ):
            raise ValueError(
                "idempotency_key must be 8-128 ASCII letters, numbers, dots, "
                "underscores, colons, or hyphens"
            )
        if outcome not in {"completed", "failed", "unsupported"}:
            raise ValueError("outcome must be completed, failed, or unsupported")

        confidence_raw = payload.get("confidence")
        confidence = int(confidence_raw) if confidence_raw is not None else None
        response_ms = int(payload.get("response_ms", 0))
        hints_used = int(payload.get("hints_used", 0))
        if confidence is not None and not 1 <= confidence <= 5:
            raise ValueError("confidence must be between 1 and 5")
        if not 0 <= response_ms <= 3_600_000:
            raise ValueError("response_ms must be between 0 and 3600000")
        if not 0 <= hints_used <= 100:
            raise ValueError("hints_used must be between 0 and 100")
        for field_name in ("answer_text", "transcript"):
            field_value = payload.get(field_name)
            if field_value is not None and len(str(field_value)) > 10_000:
                raise ValueError(f"{field_name} must not exceed 10000 characters")
        unsupported_reason_raw = payload.get("unsupported_reason")
        unsupported_reason = (
            str(unsupported_reason_raw).strip()
            if unsupported_reason_raw is not None
            else None
        )
        if outcome == "unsupported" and not unsupported_reason:
            raise ValueError("unsupported_reason is required for an unsupported step")
        if unsupported_reason is not None and len(unsupported_reason) > 100:
            raise ValueError("unsupported_reason must not exceed 100 characters")

        normalized_payload = {
            "outcome": outcome,
            "is_correct": payload.get("is_correct"),
            "confidence": confidence,
            "response_ms": response_ms,
            "hints_used": hints_used,
            "answer_text": payload.get("answer_text"),
            "transcript": payload.get("transcript"),
            "unsupported_reason": unsupported_reason,
        }
        request_hash = hashlib.sha256(
            json.dumps(
                {
                    "session_id": clean_session_id,
                    "step_key": clean_step_key,
                    **normalized_payload,
                },
                ensure_ascii=False,
                sort_keys=True,
                separators=(",", ":"),
            ).encode("utf-8")
        ).hexdigest()
        with self.database.transaction() as connection:
            duplicate = connection.execute(
                """
                SELECT request_hash, response_json
                FROM practice_step_events
                WHERE session_id = ? AND idempotency_key = ?
                """,
                (clean_session_id, idempotency_key),
            ).fetchone()
            if duplicate is not None:
                if not hmac.compare_digest(str(duplicate["request_hash"]), request_hash):
                    raise PracticeConflictError(
                        "The idempotency key was already used with different practice evidence."
                    )
                stored = json.loads(str(duplicate["response_json"]))
                if not isinstance(stored, dict):
                    raise sqlite3.DatabaseError(
                        "Stored practice idempotency response is invalid"
                    )
                return {**stored, "duplicate": True}

            session = connection.execute(
                "SELECT * FROM practice_sessions WHERE id = ?",
                (clean_session_id,),
            ).fetchone()
            if session is None:
                raise KeyError("Practice session is not available")
            plan = self._decode_practice_plan(session["plan_json"])
            current_step = int(session["current_step"])
            steps = plan["steps"]
            if str(session["status"]) != "active" or current_step >= len(steps):
                raise PracticeConflictError("The practice session is already complete.")
            expected_step = steps[current_step]
            if clean_step_key != str(expected_step["key"]):
                raise PracticeConflictError(
                    f"Expected practice step {expected_step['key']!r}; refresh today's session."
                )

            engine = LocalLearningEngine()
            meaningful = engine.is_meaningful_step(expected_step) and outcome != "unsupported"
            now = iso_now()
            outcome_json = {
                **normalized_payload,
                "meaningful": meaningful,
            }
            cursor = connection.execute(
                """
                INSERT INTO practice_step_events(
                    session_id, step_key, idempotency_key, request_hash,
                    outcome, meaningful, outcome_json, response_json, created_at
                ) VALUES(?, ?, ?, ?, ?, ?, ?, '{}', ?)
                """,
                (
                    clean_session_id,
                    clean_step_key,
                    idempotency_key,
                    request_hash,
                    outcome,
                    int(meaningful),
                    json.dumps(
                        outcome_json,
                        ensure_ascii=False,
                        sort_keys=True,
                        separators=(",", ":"),
                    ),
                    now,
                ),
            )
            event_id_raw = cursor.lastrowid
            if event_id_raw is None:
                raise sqlite3.DatabaseError("SQLite did not return a practice event ID")

            progress_payload = None
            xp_awarded = 0
            if meaningful:
                concept = expected_step.get("concept")
                lesson_key = (
                    str(concept.get("lesson_key", "a0.first_sentences"))
                    if isinstance(concept, dict)
                    else "a0.first_sentences"
                )
                successful = outcome == "completed" and normalized_payload["is_correct"] is not False
                progress_payload = self._record_curriculum_progress(
                    connection,
                    lesson_key=lesson_key,
                    successful=successful,
                    updated_at=now,
                )
                xp_awarded = self._record_practice_review(
                    connection,
                    session_id=clean_session_id,
                    plan=plan,
                    step=expected_step,
                    answer=normalized_payload,
                    successful=successful,
                )
                xp_before = self._total_xp(connection)
                self._award_daily_tasks(connection, now)
                xp_awarded += self._total_xp(connection) - xp_before

            step_completed = outcome == "completed"
            next_index = current_step + 1 if step_completed else current_step
            completed = next_index >= len(steps)
            connection.execute(
                """
                UPDATE practice_sessions
                SET current_step = ?,
                    status = ?,
                    updated_at = ?,
                    completed_at = ?
                WHERE id = ?
                """,
                (
                    next_index,
                    "completed" if completed else "active",
                    now,
                    now if completed else None,
                    clean_session_id,
                ),
            )
            updated_session = connection.execute(
                "SELECT * FROM practice_sessions WHERE id = ?",
                (clean_session_id,),
            ).fetchone()
            if updated_session is None:  # pragma: no cover - defensive SQLite boundary
                raise sqlite3.DatabaseError("SQLite lost the practice session")
            response = {
                "accepted": True,
                "saved": True,
                "duplicate": False,
                "xp_awarded": xp_awarded,
                "next_action": (
                    "continue"
                    if step_completed
                    else "manual_fallback"
                    if outcome == "unsupported"
                    else "retry"
                ),
                "event": {
                    "id": int(event_id_raw),
                    "step_key": clean_step_key,
                    "outcome": outcome,
                    "meaningful": meaningful,
                    "created_at": now,
                },
                "curriculum_progress": progress_payload,
                "session": self._practice_session_payload(connection, updated_session),
            }
            connection.execute(
                """
                UPDATE practice_step_events
                SET response_json = ?
                WHERE id = ?
                """,
                (
                    json.dumps(
                        response,
                        ensure_ascii=False,
                        sort_keys=True,
                        separators=(",", ":"),
                    ),
                    int(event_id_raw),
                ),
            )
            return response

    def submit_learning_core_attempt(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Accept evidence for the server-owned activity and advance the learning loop.

        The request intentionally contains no phase, skill, mastery, interval, or XP fields.
        Those values are derived from persisted state and trusted domain rules.
        """
        item_id = int(payload.get("item_id", 0))
        is_correct = bool(payload.get("is_correct", False))
        confidence = int(payload.get("confidence", 3))
        response_ms = int(payload.get("response_ms", 0))
        hints_used = int(payload.get("hints_used", 0))
        answer_text_raw = payload.get("answer_text")
        answer_text = str(answer_text_raw) if answer_text_raw is not None else None
        activity_token = str(payload.get("activity_token", "")).strip()
        idempotency_key = str(payload.get("idempotency_key", "")).strip()
        if item_id < 1:
            raise ValueError("item_id must be positive")
        if not 1 <= confidence <= 5:
            raise ValueError("confidence must be between 1 and 5")
        if not 0 <= response_ms <= 3_600_000:
            raise ValueError("response_ms must be between 0 and 3600000")
        if not 0 <= hints_used <= 100:
            raise ValueError("hints_used must be between 0 and 100")
        if answer_text is not None and len(answer_text) > 10_000:
            raise ValueError("answer_text must not exceed 10000 characters")
        if len(activity_token) != 64 or any(
            character not in "0123456789abcdef" for character in activity_token
        ):
            raise ValueError("activity_token must be a 64-character lowercase hexadecimal token")
        if not 8 <= len(idempotency_key) <= 128 or any(
            not (character.isascii() and (character.isalnum() or character in "._:-"))
            for character in idempotency_key
        ):
            raise ValueError(
                "idempotency_key must be 8-128 ASCII letters, numbers, dots, underscores, "
                "colons, or hyphens"
            )

        request_hash = self._learning_core_request_hash(
            {
                "item_id": item_id,
                "is_correct": is_correct,
                "confidence": confidence,
                "response_ms": response_ms,
                "hints_used": hints_used,
                "answer_text": answer_text,
                "activity_token": activity_token,
            }
        )

        now_dt = utc_now()
        now = now_dt.isoformat(timespec="seconds")
        mastery: MasteryState | None = None
        schedule: dict[str, Any] | None = None

        with self.database.transaction() as connection:
            replay = connection.execute(
                """
                SELECT request_hash, response_json
                FROM learning_core_idempotency
                WHERE idempotency_key = ?
                """,
                (idempotency_key,),
            ).fetchone()
            if replay is not None:
                if not hmac.compare_digest(str(replay["request_hash"]), request_hash):
                    raise LearningCoreConflictError(
                        "The idempotency key was already used with a different attempt payload."
                    )
                try:
                    replayed_response = json.loads(str(replay["response_json"]))
                except (TypeError, json.JSONDecodeError) as error:
                    raise sqlite3.DatabaseError(
                        "Stored learning-core idempotency response is invalid"
                    ) from error
                if not isinstance(replayed_response, dict):
                    raise sqlite3.DatabaseError(
                        "Stored learning-core idempotency response is not an object"
                    )
                replayed_response["duplicate"] = True
                return cast(dict[str, Any], replayed_response)

            state_payload, item = self._learning_core_read_model(connection, now_dt=now_dt)
            current = state_payload["state"]
            if item is None:
                raise KeyError("No learning-core activity is currently available")
            if int(item["id"]) != item_id:
                raise LearningCoreConflictError(
                    "The activity token and item do not match the current learning activity. "
                    "Fetch /api/v1/learning-core/next and retry with a new idempotency key."
                )
            if current["wait_until"] is not None:
                raise LearningCoreConflictError(
                    "The delayed review is not due yet; use wait_until from learning-core state"
                )
            current_activity = self._learning_core_activity(state_payload, item)
            if current_activity is None or not hmac.compare_digest(
                str(current_activity["activity_token"]),
                activity_token,
            ):
                raise LearningCoreConflictError(
                    "The activity token is stale or does not match the current item and phase. "
                    "Fetch /api/v1/learning-core/next and retry with a new idempotency key."
                )

            phase = cast(LessonPhase, current["phase"])
            support = cast(ReadingSupport, current["reading_support"])
            skill = skill_for_activity(phase, support)
            if (
                phase in {"retrieval", "delayed_review"}
                and not bool(current["niqqud_available"])
            ):
                skill = "unpointed_reading"
            evidence_kind = evidence_kind_for_activity(phase, hints_used)
            cursor = connection.execute(
                """
                INSERT INTO learning_core_attempts(
                    item_id, phase, skill_dimension, evidence_kind, reading_support, is_correct,
                    confidence, response_ms, hints_used, answer_text, created_at
                ) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    item_id,
                    phase,
                    skill,
                    evidence_kind,
                    support,
                    int(is_correct),
                    confidence,
                    response_ms,
                    hints_used,
                    answer_text,
                    now,
                ),
            )
            attempt_id_raw = cursor.lastrowid
            if attempt_id_raw is None:
                raise sqlite3.DatabaseError("SQLite did not return a learning-core attempt ID")
            attempt_id = int(attempt_id_raw)

            support_state = self._reading_support_record(connection, item_id)
            reading_decision = None
            if phase in {"retrieval", "delayed_review"}:
                reading_decision = apply_reading_evidence(
                    support,
                    success_streak=int(support_state["success_streak"]),
                    total_successes=int(support_state["total_successes"]),
                    total_failures=int(support_state["total_failures"]),
                    is_correct=is_correct,
                    hints_used=hints_used,
                    has_niqqud=bool(current["niqqud_available"]),
                )
                connection.execute(
                    """
                    INSERT INTO reading_support_state(
                        concept_key, support_level, success_streak,
                        total_successes, total_failures, updated_at
                    ) VALUES(?, ?, ?, ?, ?, ?)
                    ON CONFLICT(concept_key) DO UPDATE SET
                        support_level = excluded.support_level,
                        success_streak = excluded.success_streak,
                        total_successes = excluded.total_successes,
                        total_failures = excluded.total_failures,
                        updated_at = excluded.updated_at
                    """,
                    (
                        f"item:{item_id}",
                        reading_decision.level,
                        reading_decision.success_streak,
                        reading_decision.total_successes,
                        reading_decision.total_failures,
                        now,
                    ),
                )

            mastery_evidence = phase == "corrected_retry" or (
                phase in {"retrieval", "delayed_review", "transfer"} and hints_used == 0
            )
            if mastery_evidence:
                mastery = self._update_item_mastery(
                    connection,
                    item_id=item_id,
                    modality=skill,
                    is_correct=is_correct,
                    confidence=confidence,
                    response_ms=response_ms,
                    hints_used=hints_used,
                    updated_at=now,
                )

            if (phase == "corrected_retry" and is_correct) or phase == "delayed_review":
                schedule = self._schedule_learning_core_review(
                    connection,
                    item_id=item_id,
                    is_correct=is_correct,
                    confidence=confidence,
                    hints_used=hints_used,
                    now_dt=now_dt,
                )

            transition = transition_phase(phase, is_correct=is_correct)
            next_item_id = None if phase == "reflection" else item_id
            next_state_version = int(current["state_version"]) + 1
            connection.execute(
                """
                INSERT INTO learning_core_state(
                    profile_id, current_item_id, phase, updated_at, state_version
                ) VALUES(1, ?, ?, ?, ?)
                ON CONFLICT(profile_id) DO UPDATE SET
                    current_item_id = excluded.current_item_id,
                    phase = excluded.phase,
                    updated_at = excluded.updated_at,
                    state_version = excluded.state_version
                """,
                (next_item_id, transition.to_phase, now, next_state_version),
            )
            connection.execute(
                """
                INSERT INTO user_events(
                    event_type, entity_type, entity_id, payload_json, created_at
                ) VALUES('learning_core_attempted', 'learning_item', ?, ?, ?)
                """,
                (
                    str(item_id),
                    json.dumps(
                        {
                            "phase": phase,
                            "skill_dimension": skill,
                            "evidence_kind": evidence_kind,
                            "correct": is_correct,
                            "reading_support": support,
                        }
                    ),
                    now,
                ),
            )
            reading_payload = (
                asdict(reading_decision)
                if reading_decision is not None
                else {
                    "level": support_state["support_level"],
                    "success_streak": int(support_state["success_streak"]),
                    "total_successes": int(support_state["total_successes"]),
                    "total_failures": int(support_state["total_failures"]),
                    "evidence_to_advance": int(support_state["evidence_to_advance"]),
                    "advanced": False,
                    "restored": False,
                    "reason": "This phase does not change reading-support evidence.",
                }
            )
            next_state_payload, next_item = self._learning_core_read_model(
                connection,
                now_dt=now_dt,
            )
            response = {
                "contract_version": CONTRACT_VERSION,
                "accepted": True,
                "duplicate": False,
                "attempt": {
                    "id": attempt_id,
                    "item_id": item_id,
                    "phase": phase,
                    "skill_dimension": skill,
                    "evidence_kind": evidence_kind,
                    "evidence_source": "learner_self_report",
                    "is_correct": is_correct,
                    "reading_support": support,
                },
                "transition": asdict(transition),
                "mastery": asdict(mastery) if mastery is not None else None,
                "reading_support_state": reading_payload,
                "schedule": schedule,
                "next_activity": self._learning_core_activity(next_state_payload, next_item),
                "state": next_state_payload["state"],
            }
            connection.execute(
                """
                INSERT INTO learning_core_idempotency(
                    idempotency_key, request_hash, activity_token,
                    response_json, created_at
                ) VALUES(?, ?, ?, ?, ?)
                """,
                (
                    idempotency_key,
                    request_hash,
                    activity_token,
                    json.dumps(
                        response,
                        ensure_ascii=False,
                        sort_keys=True,
                        separators=(",", ":"),
                    ),
                    now,
                ),
            )
            connection.execute(
                """
                DELETE FROM learning_core_idempotency
                WHERE idempotency_key IN (
                    SELECT idempotency_key
                    FROM learning_core_idempotency
                    ORDER BY created_at DESC, idempotency_key DESC
                    LIMIT -1 OFFSET ?
                )
                """,
                (LEARNING_CORE_IDEMPOTENCY_RETENTION,),
            )
            return response

    def submit_review(self, item_id: int, payload: dict[str, Any]) -> dict[str, Any]:
        """Record a review and atomically update adaptive systems.

        Args:
            item_id: Reviewed item.
            payload: Correctness, modality, confidence, timing, hints, and answer.

        Returns:
            Updated schedule, mastery, XP, and newly unlocked achievements.

        Raises:
            KeyError: If the item does not exist.
            ValueError: If review values are invalid.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); item = repo.create_item({"hebrew_text": "כן"})
            >>> repo.submit_review(item["id"], {"is_correct": True, "confidence": 4})["schedule"]["repetitions"]
            1
        """
        with self.database.transaction() as connection:
            return self._review_in_transaction(connection, item_id, payload)

    def _review_in_transaction(
        self,
        connection: sqlite3.Connection,
        item_id: int,
        payload: Mapping[str, Any],
    ) -> dict[str, Any]:
        """Apply one review and its schedule, mastery and XP in the active transaction."""
        confidence = int(payload.get("confidence", 3))
        is_correct = bool(payload.get("is_correct", False))
        response_ms = int(payload.get("response_ms", 0))
        hints_used = int(payload.get("hints_used", 0))
        modality = str(payload.get("modality", "recognition"))
        exercise_type = str(payload.get("exercise_type", "mixed_review"))
        now_dt = utc_now()
        now = now_dt.isoformat(timespec="seconds")

        row = connection.execute(
            """
            SELECT r.*
            FROM learning_items i
            JOIN review_state r ON r.item_id = i.id
            WHERE i.id = ?
            """,
            (item_id,),
        ).fetchone()
        if row is None:
            raise KeyError(f"Learning item {item_id} not found")

        previous = self._review_state_from_row(row)
        result = self._apply_review_policy(
            connection,
            item_id=item_id,
            row=row,
            is_correct=is_correct,
            confidence=confidence,
            hints_used=hints_used,
            now_dt=now_dt,
        )
        decision = result.decision
        connection.execute(
            """
            INSERT INTO attempts(
                item_id, exercise_type, modality, is_correct, response_ms,
                confidence, hints_used, mistake_category, answer_text, created_at
            ) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item_id,
                exercise_type,
                modality,
                int(is_correct),
                response_ms,
                confidence,
                hints_used,
                payload.get("mistake_category"),
                payload.get("answer_text"),
                now,
            ),
        )

        mastery = self._update_item_mastery(
            connection,
            item_id=item_id,
            modality=modality,
            is_correct=is_correct,
            confidence=confidence,
            response_ms=response_ms,
            hints_used=hints_used,
            updated_at=now,
        )

        xp_before = self._total_xp(connection)
        xp_awarded = 0
        if is_correct:
            multiplier = 1.8 if previous.lapses >= 3 and decision.was_successful else 1.0
            action = XPAction.DIFFICULT_MASTERY if multiplier > 1 else XPAction.CORRECT_REVIEW
            xp_awarded = self._award_xp(connection, action, "attempt", str(item_id), multiplier)
        if modality == "speaking":
            xp_awarded += self._award_xp(
                connection, XPAction.SPEAKING_ATTEMPT, "attempt", str(item_id)
            )

        newly_unlocked = self._unlock_achievements(connection, now)
        xp_awarded += sum(achievement.xp_reward for achievement in newly_unlocked)

        connection.execute(
            """
            INSERT INTO user_events(event_type, entity_type, entity_id, payload_json, created_at)
            VALUES('review_submitted', 'learning_item', ?, ?, ?)
            """,
            (
                str(item_id),
                json.dumps(
                    {
                        "correct": is_correct,
                        "modality": modality,
                        "quality": decision.quality,
                        "xp_awarded": xp_awarded,
                    }
                ),
                now,
            ),
        )
        xp_after = self._total_xp(connection)

        return {
            "item_id": item_id,
            "schedule": self._schedule_payload(result),
            "mastery": asdict(mastery),
            "xp_awarded": xp_after - xp_before,
            "xp": level_progress(xp_after),
            "new_achievements": [asdict(item) for item in newly_unlocked],
        }

    def spoken_spellings(self, target_text: str, item_id: int | None) -> tuple[str, ...]:
        """Return every reviewed spelling a speech recognizer may use for one saved word."""
        if item_id is None:
            return (target_text,)
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            row = connection.execute(
                "SELECT hebrew_text, hebrew_with_niqqud FROM learning_items WHERE id = ?",
                (item_id,),
            ).fetchone()
        finally:
            if should_close:
                connection.close()
        if row is None:
            return (target_text,)
        spellings = {str(value) for value in row if value}
        known = {normalize_hebrew(spelling) for spelling in spellings}
        if normalize_hebrew(target_text) not in known:
            return (target_text,)
        return (target_text, *sorted(spellings - {target_text}))

    def record_pronunciation_attempt(
        self,
        *,
        target_text: str,
        transcript: str,
        score: int,
        breakdown: dict[str, Any],
        provider: str,
        item_id: int | None = None,
        retained_path: str | None = None,
        verified_speech_evidence: bool = False,
        evidence_key: str | None = None,
    ) -> dict[str, Any]:
        """Atomically store pronunciation history and trusted learning signals.

        An explicit item link must match the target text. Without an explicit link,
        exactly one active item with the same normalized Hebrew text is linked
        automatically. Client-supplied transcripts remain history-only; only
        server-verified speech evidence may change mastery or XP.
        """
        if not 0 <= score <= 100:
            raise ValueError("Pronunciation score must be between 0 and 100")
        normalized_target = normalize_hebrew(target_text)
        if not normalized_target:
            raise ValueError("Pronunciation target must contain Hebrew text")
        if verified_speech_evidence and not evidence_key:
            raise ValueError("Verified speech evidence requires an idempotency key")
        if evidence_key is not None and not verified_speech_evidence:
            raise ValueError("Speech evidence keys require verified server evidence")
        if evidence_key is not None and not 1 <= len(evidence_key) <= 120:
            raise ValueError("Speech evidence key is invalid")

        now = iso_now()
        provider_name = provider.strip() or "unknown"
        stored_provider = (
            provider_name
            if verified_speech_evidence
            else f"unverified:{provider_name.removeprefix('unverified:')}"
        )
        with self.database.transaction() as connection:
            if evidence_key is not None:
                replay = connection.execute(
                    """
                    SELECT id, item_id, target_text, transcript, score, provider
                    FROM audio_attempts
                    WHERE evidence_key = ?
                    """,
                    (evidence_key,),
                ).fetchone()
                if replay is not None:
                    if (
                        replay["target_text"] != target_text
                        or replay["transcript"] != transcript
                        or int(replay["score"]) != score
                        or replay["provider"] != stored_provider
                    ):
                        raise ValueError(
                            "Speech evidence was already used for a different attempt"
                        )
                    replay_item_id = (
                        int(replay["item_id"])
                        if replay["item_id"] is not None
                        else None
                    )
                    replay_correct = (
                        int(replay["score"]) >= PRONUNCIATION_MASTERY_THRESHOLD
                        if replay_item_id is not None
                        else None
                    )
                    current_xp = self._total_xp(connection)
                    return {
                        "attempt_id": int(replay["id"]),
                        "linked_item_id": replay_item_id,
                        "learning_updated": replay_item_id is not None,
                        "evidence_verified": True,
                        "is_correct": replay_correct,
                        "mastery": None,
                        "xp_awarded": 0,
                        "xp": level_progress(current_xp),
                        "new_achievements": [],
                        "mastery_threshold": PRONUNCIATION_MASTERY_THRESHOLD,
                        "replayed": True,
                    }
            linked_item_id = self._resolve_pronunciation_item(
                connection,
                normalized_target=normalized_target,
                requested_item_id=item_id,
            )
            learning_eligible = linked_item_id is not None and verified_speech_evidence
            cursor = connection.execute(
                """
                INSERT INTO audio_attempts(
                    item_id, target_text, transcript, score, breakdown_json,
                    provider, retained_path, evidence_key, created_at
                ) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    linked_item_id,
                    target_text,
                    transcript,
                    score,
                    json.dumps(breakdown, ensure_ascii=False),
                    stored_provider,
                    retained_path,
                    evidence_key,
                    now,
                ),
            )
            attempt_id_raw = cursor.lastrowid
            if attempt_id_raw is None:
                raise sqlite3.DatabaseError("SQLite did not return an audio attempt ID")
            attempt_id = int(attempt_id_raw)

            xp_before = self._total_xp(connection)
            mastery: MasteryState | None = None
            newly_unlocked: list[Any] = []
            is_correct: bool | None = None
            if learning_eligible:
                assert linked_item_id is not None
                is_correct = score >= PRONUNCIATION_MASTERY_THRESHOLD
                assessment_confidence = max(1, min(5, (score + 19) // 20))
                connection.execute(
                    """
                    INSERT INTO attempts(
                        item_id, exercise_type, modality, is_correct, response_ms,
                        confidence, hints_used, mistake_category, answer_text, created_at
                    ) VALUES(?, 'pronunciation', 'speaking', ?, 0, ?, 0, ?, ?, ?)
                    """,
                    (
                        linked_item_id,
                        int(is_correct),
                        assessment_confidence,
                        None if is_correct else "pronunciation_transcript_mismatch",
                        transcript,
                        now,
                    ),
                )
                mastery = self._update_item_mastery(
                    connection,
                    item_id=linked_item_id,
                    modality="speaking",
                    is_correct=is_correct,
                    confidence=assessment_confidence,
                    response_ms=0,
                    hints_used=0,
                    updated_at=now,
                )
                self._award_xp(
                    connection,
                    XPAction.SPEAKING_ATTEMPT,
                    "audio_attempt",
                    str(attempt_id),
                )
                newly_unlocked = self._unlock_achievements(connection, now)

            xp_after = self._total_xp(connection)
            connection.execute(
                """
                INSERT INTO user_events(event_type, entity_type, entity_id, payload_json, created_at)
                VALUES('pronunciation_scored', ?, ?, ?, ?)
                """,
                (
                    "learning_item" if learning_eligible else "audio_attempt",
                    str(linked_item_id if learning_eligible else attempt_id),
                    json.dumps(
                        {
                            "audio_attempt_id": attempt_id,
                            "score": score,
                            "method": "transcript_similarity",
                            "provider": stored_provider,
                            "evidence_verified": verified_speech_evidence,
                            "is_correct": is_correct,
                            "xp_awarded": xp_after - xp_before,
                        }
                    ),
                    now,
                ),
            )

        return {
            "attempt_id": attempt_id,
            "linked_item_id": linked_item_id,
            "learning_updated": learning_eligible,
            "evidence_verified": verified_speech_evidence,
            "is_correct": is_correct,
            "mastery": asdict(mastery) if mastery is not None else None,
            "xp_awarded": xp_after - xp_before,
            "xp": level_progress(xp_after),
            "new_achievements": [asdict(item) for item in newly_unlocked],
            "mastery_threshold": PRONUNCIATION_MASTERY_THRESHOLD,
            "replayed": False,
        }

    def recommendations(self, limit: int = 8) -> list[dict[str, Any]]:
        """Build explainable recommendations from stored review and attempt signals.

        Args:
            limit: Maximum recommendations.

        Returns:
            Serialized recommendations.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); repo.create_item({"hebrew_text": "כן"})
            >>> repo.recommendations(1)[0]["item_id"]
            1
        """
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            rows = connection.execute(
                """
                SELECT i.id, i.hebrew_text, i.context_label, i.priority, i.created_at,
                       r.due_at, r.lapses, r.repetitions,
                       COALESCE(AVG(CASE WHEN a.is_correct = 0 THEN 1.0 ELSE 0.0 END), 0) AS error_rate,
                       COUNT(a.id) AS attempt_count
                FROM learning_items i
                JOIN review_state r ON r.item_id = i.id
                LEFT JOIN attempts a ON a.item_id = i.id
                WHERE i.archived_at IS NULL
                GROUP BY i.id
                """
            ).fetchall()
            now = utc_now()
            candidates: list[RecommendationCandidate] = []
            for row in rows:
                created = datetime.fromisoformat(row["created_at"])
                age_days = max(0.0, (now - created).total_seconds() / 86400)
                freshness = max(0.0, 1.0 - age_days / 30)
                context = row["context_label"]
                goal_alignment = 0.9 if context in {"workplace", "daily_life", "speaking"} else 0.55
                modality = "speaking" if float(row["error_rate"]) > 0.45 else "mixed_review"
                candidates.append(
                    RecommendationCandidate(
                        item_id=int(row["id"]),
                        label=row["hebrew_text"],
                        urgency=review_urgency(datetime.fromisoformat(row["due_at"]), now),
                        weakness=min(1.0, float(row["error_rate"]) + int(row["lapses"]) * 0.1),
                        relevance=float(row["priority"]),
                        goal_alignment=goal_alignment,
                        freshness=freshness,
                        exploration_bonus=0.08 if int(row["attempt_count"]) == 0 else 0.0,
                        repetition_penalty=min(0.2, int(row["repetitions"]) * 0.015),
                        recommended_exercise=modality,
                        estimated_minutes=3 if modality == "speaking" else 2,
                    )
                )
            return [asdict(item) for item in rank_candidates(candidates, limit)]
        finally:
            if should_close:
                connection.close()

    def dashboard(self) -> dict[str, Any]:
        """Return the personalized dashboard payload.

        Returns:
            Profile, XP, due reviews, focus, recommendations, and achievements.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); repo.dashboard()["profile"]["display_name"]
            'Learner'
        """
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            profile = connection.execute("SELECT * FROM profiles WHERE id = 1").fetchone()
            if profile is None:
                self.ensure_default_profile()
                return self.dashboard()
            due_count = connection.execute(
                """
                SELECT COUNT(*) FROM review_state r
                JOIN learning_items i ON i.id = r.item_id
                WHERE i.archived_at IS NULL AND r.due_at <= ?
                """,
                (iso_now(),),
            ).fetchone()[0]
            total_items = connection.execute(
                "SELECT COUNT(*) FROM learning_items WHERE archived_at IS NULL"
            ).fetchone()[0]
            error_rows = connection.execute(
                """
                SELECT mistake_category, COUNT(*) AS count
                FROM attempts
                WHERE mistake_category IS NOT NULL
                GROUP BY mistake_category
                """
            ).fetchall()
            error_counts = {row["mistake_category"]: int(row["count"]) for row in error_rows}
            total_xp = self._total_xp(connection)
            achievements = [
                dict(row)
                for row in connection.execute(
                    "SELECT * FROM unlocked_achievements ORDER BY unlocked_at DESC"
                ).fetchall()
            ]
            recent_accuracy_row = connection.execute(
                """
                SELECT AVG(is_correct) AS accuracy, COUNT(*) AS answers
                FROM (SELECT is_correct FROM attempts ORDER BY created_at DESC LIMIT 50)
                """
            ).fetchone()
            accuracy = float(recent_accuracy_row["accuracy"] or 0)
            # How many answers the accuracy is taken over: with none yet, 0.0 means "no data", not "all wrong".
            recent_answers = int(recent_accuracy_row["answers"] or 0)
            daily_goal = self._daily_goal_state(connection)
            alphabet_summary = self._alphabet_summary(connection)
        finally:
            if should_close:
                connection.close()

        return {
            "profile": dict(profile),
            "today": {
                "due_reviews": int(due_count),
                "new_phrases": 2 if due_count < 12 else 0,
                "speaking_drills": 1,
                "estimated_minutes": int(profile["daily_minutes"]),
                "daily_goal": daily_goal,
            },
            "stats": {
                "total_items": int(total_items),
                "recent_accuracy": round(accuracy, 4),
                "recent_answers": recent_answers,
                "mastery_percent": round(accuracy * 100),
                "streak_days": self._calculate_streak(),
            },
            "xp": level_progress(total_xp),
            "focus": focus_summary(error_counts),
            "recommendations": self.recommendations(5),
            "achievements": achievements,
            "alphabet_summary": alphabet_summary,
            "mission": {
                "title": "Use one confident workplace phrase",
                "hebrew": "אני אטפל בזה",
                "translation_en": "I’ll take care of it.",
                "translation_es": "Me encargaré de eso.",
            },
        }

    @staticmethod
    def _daily_goal_state(connection: sqlite3.Connection) -> dict[str, Any]:
        """Return meaningful daily actions independently from XP and accuracy."""
        local_now = datetime.now(PRACTICE_TIMEZONE)
        local_date = local_now.date().isoformat()
        local_start = local_now.replace(
            hour=0,
            minute=0,
            second=0,
            microsecond=0,
        )
        next_local_start = local_start + timedelta(days=1)
        utc_start = local_start.astimezone(timezone.utc).isoformat(
            timespec="seconds"
        )
        utc_end = next_local_start.astimezone(timezone.utc).isoformat(
            timespec="seconds"
        )
        row = connection.execute(
            """
            SELECT
                (
                    SELECT COUNT(e.id)
                    FROM practice_sessions s
                    JOIN practice_step_events e
                      ON e.session_id = s.id AND e.meaningful = 1
                    WHERE s.profile_id = 1 AND s.local_date = ?
                )
                +
                (
                    SELECT COUNT(a.id)
                    FROM alphabet_attempts a
                    WHERE a.is_correct = 1
                      AND a.created_at >= ?
                      AND a.created_at < ?
                ) AS completed
            """,
            (local_date, utc_start, utc_end),
        ).fetchone()
        completed = int(row["completed"] if row is not None else 0)
        target = 5
        return {
            "target": target,
            "completed": min(target, completed),
            "achieved": completed >= target,
            "evidence": "meaningful_practice_and_alphabet_events",
        }

    def export_json(self, destination: Path) -> Path:
        """Export portable learner data without secrets or raw provider tokens.

        Args:
            destination: JSON output path.

        Returns:
            Resolved destination path.

        Raises:
            OSError: If the file cannot be written.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); repo.export_json(Path('/tmp/ivrit-export.json')).exists()
            True
        """
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            payload = {
                "format": PORTABLE_EXPORT_FORMAT,
                "exported_at": iso_now(),
                "tables": {
                    table: [
                        dict(row) for row in connection.execute(f"SELECT * FROM {table}").fetchall()
                    ]
                    for table in PORTABLE_EXPORT_TABLES
                },
            }
        finally:
            if should_close:
                connection.close()
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        return destination.resolve()

    def import_json(self, source: Path) -> dict[str, Any]:
        """Atomically restore one portable learner export.

        The restore replaces only the explicit learner tables included in the
        portable format. Schema metadata, OAuth identities, sessions, provider
        credentials, push endpoints, bug reports, and connector tokens are
        deliberately outside the import boundary.
        """
        if not source.exists() or not source.is_file():
            raise FileNotFoundError(f"Learner export not found: {source}")
        source_size = source.stat().st_size
        if source_size <= 0:
            raise ValueError("Learner export is empty")
        if source_size > MAX_PORTABLE_IMPORT_BYTES:
            raise ValueError("Learner export exceeds the 32 MB restore limit")
        try:
            payload = json.loads(source.read_text(encoding="utf-8"))
        except (OSError, UnicodeDecodeError, json.JSONDecodeError) as error:
            raise ValueError("Learner export is not valid UTF-8 JSON") from error
        if not isinstance(payload, dict) or payload.get("format") != PORTABLE_EXPORT_FORMAT:
            raise ValueError(f"Learner export must use {PORTABLE_EXPORT_FORMAT}")
        tables = payload.get("tables")
        if not isinstance(tables, dict):
            raise ValueError("Learner export tables must be an object")
        unknown_tables = set(tables) - set(PORTABLE_EXPORT_TABLES)
        if unknown_tables:
            raise ValueError(
                "Learner export contains unsupported tables: "
                + ", ".join(sorted(str(table) for table in unknown_tables))
            )

        prepared: dict[str, list[dict[str, Any]]] = {}
        total_rows = 0
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            for table in PORTABLE_EXPORT_TABLES:
                raw_rows = tables.get(table, [])
                if not isinstance(raw_rows, list):
                    raise ValueError(f"Learner export table {table} must be an array")
                allowed_columns = {
                    str(row["name"])
                    for row in connection.execute(
                        f"PRAGMA table_info({table})"
                    ).fetchall()
                }
                clean_rows: list[dict[str, Any]] = []
                for raw_row in raw_rows:
                    if not isinstance(raw_row, dict) or not raw_row:
                        raise ValueError(
                            f"Learner export table {table} contains an invalid row"
                        )
                    unknown_columns = set(raw_row) - allowed_columns
                    if unknown_columns:
                        raise ValueError(
                            f"Learner export table {table} contains unsupported columns: "
                            + ", ".join(sorted(str(column) for column in unknown_columns))
                        )
                    if any(
                        not isinstance(value, (str, int, float, bool, type(None)))
                        for value in raw_row.values()
                    ):
                        raise ValueError(
                            f"Learner export table {table} contains a non-scalar value"
                        )
                    _require_readable_dates(table, raw_row)
                    clean_rows.append(dict(raw_row))
                total_rows += len(clean_rows)
                if total_rows > MAX_PORTABLE_IMPORT_ROWS:
                    raise ValueError("Learner export exceeds the 250000-row restore limit")
                prepared[table] = clean_rows

            connection.execute("BEGIN IMMEDIATE")
            connection.execute("PRAGMA defer_foreign_keys = ON")
            try:
                for table in PORTABLE_IMPORT_RESET_ONLY_TABLES:
                    connection.execute(f"DELETE FROM {table}")
                for table in reversed(PORTABLE_EXPORT_TABLES):
                    connection.execute(f"DELETE FROM {table}")
                for table in PORTABLE_EXPORT_TABLES:
                    for row in prepared[table]:
                        columns = tuple(row)
                        placeholders = ", ".join("?" for _ in columns)
                        column_sql = ", ".join(columns)
                        connection.execute(
                            f"INSERT INTO {table}({column_sql}) VALUES({placeholders})",
                            tuple(row[column] for column in columns),
                        )
                profile = connection.execute(
                    "SELECT id FROM profiles WHERE id = 1"
                ).fetchone()
                if profile is None:
                    raise ValueError("Learner export must contain profile id 1")
                reminder_reset_at = iso_now()
                connection.execute(
                    """
                    INSERT INTO notification_preferences(
                        profile_id, enabled, preferred_time, timezone,
                        quiet_hours_start, quiet_hours_end, max_daily,
                        created_at, updated_at
                    ) VALUES(1, 0, '19:00', 'Asia/Jerusalem', '22:00', '08:00', 1, ?, ?)
                    ON CONFLICT(profile_id) DO UPDATE SET
                        enabled = 0,
                        updated_at = excluded.updated_at
                    """,
                    (reminder_reset_at, reminder_reset_at),
                )
                foreign_key_error = connection.execute(
                    "PRAGMA foreign_key_check"
                ).fetchone()
                if foreign_key_error is not None:
                    raise ValueError("Learner export violates relational integrity")
                connection.commit()
            except Exception:
                connection.rollback()
                raise
        finally:
            if should_close:
                connection.close()
        return {
            "format": PORTABLE_EXPORT_FORMAT,
            "source": str(source.resolve()),
            "tables_restored": len(PORTABLE_EXPORT_TABLES),
            "rows_restored": total_rows,
            "personalization_restored": True,
            "push_subscriptions_restored": False,
            "reminders_enabled": False,
            "reauthorization_required": True,
        }

    def create_bug_report(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Store a privacy-conscious local bug report.

        Args:
            payload: Title, description, route, request ID, and diagnostics.

        Returns:
            Created report summary.

        Raises:
            ValueError: If title or description is missing.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.create_bug_report({"title": "Demo", "description": "Example"})["status"]
            'open'
        """
        title = str(payload.get("title", "")).strip()
        description = str(payload.get("description", "")).strip()
        if not title or not description:
            raise ValueError("title and description are required")
        created_at = iso_now()
        with self.database.transaction() as connection:
            cursor = connection.execute(
                """
                INSERT INTO bug_reports(title, description, route, request_id, diagnostics_json, created_at)
                VALUES(?, ?, ?, ?, ?, ?)
                """,
                (
                    title,
                    description,
                    payload.get("route"),
                    payload.get("request_id"),
                    json.dumps(payload.get("diagnostics", {})),
                    created_at,
                ),
            )
            report_id_raw = cursor.lastrowid
            if report_id_raw is None:
                raise sqlite3.DatabaseError("SQLite did not return a bug report ID")
            report_id = int(report_id_raw)
        return {"id": report_id, "title": title, "status": "open", "created_at": created_at}

    def get_profile(self) -> dict[str, Any]:
        """Return the local profile and weighted learning goals.

        Returns:
            Profile fields plus active goals.

        Raises:
            KeyError: If profile initialization failed.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); repo.get_profile()["display_name"]
            'Learner'
        """
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            profile = connection.execute("SELECT * FROM profiles WHERE id = 1").fetchone()
            if profile is None:
                raise KeyError("Local profile is not initialized")
            goals = [
                dict(row)
                for row in connection.execute(
                    "SELECT * FROM goals WHERE profile_id = 1 AND is_active = 1 ORDER BY weight DESC"
                ).fetchall()
            ]
            return {**dict(profile), "goals": goals}
        finally:
            if should_close:
                connection.close()

    def update_profile(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Update allow-listed learner preferences and goal weights.

        Args:
            payload: Profile fields and optional `goals` list.

        Returns:
            Updated profile.

        Raises:
            ValueError: If a field value is invalid.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); repo.update_profile({"daily_minutes": 20})["daily_minutes"]
            20
        """
        allowed_fields = {
            "display_name",
            "interface_language",
            "hebrew_level",
            "daily_minutes",
            "transliteration_mode",
            "niqqud_mode",
            "weekly_rest_day",
            "cloud_consent",
            "onboarding_step",
            "onboarding_completed",
            "guided_mode",
            "learner_mode",
            "first_steps_step",
            "first_steps_completed",
            "curriculum_track",
            "cefr_band",
            "text_scale",
            "focus_status",
            "avatar_preset_id",
            "avatar_frame_id",
            "profile_phrase_id",
            "profile_scene_id",
            "profile_emblem_id",
            "name_style_id",
            "level_medal_id",
            "celebration_id",
            "theme",
        }
        clean: dict[str, Any] = {
            key: value for key, value in payload.items() if key in allowed_fields
        }
        if "daily_minutes" in clean and not 5 <= int(clean["daily_minutes"]) <= 180:
            raise ValueError("daily_minutes must be between 5 and 180")
        if "weekly_rest_day" in clean and not 0 <= int(clean["weekly_rest_day"]) <= 6:
            raise ValueError("weekly_rest_day must use Python weekday 0–6")
        if "interface_language" in clean and clean["interface_language"] not in {"en", "es", "he"}:
            raise ValueError("interface_language must be en, es, or he")
        if "learner_mode" in clean and clean["learner_mode"] not in {
            "guided",
            "explorer",
            "experienced",
        }:
            raise ValueError("learner_mode must be guided, explorer, or experienced")
        if "curriculum_track" in clean and clean["curriculum_track"] not in CURRICULUM_TRACKS:
            raise ValueError(
                "curriculum_track must be modern_conversation, pointed_reading, "
                "or formal_professional"
            )
        if "cefr_band" in clean:
            clean["cefr_band"] = str(clean["cefr_band"]).upper()
            if clean["cefr_band"] not in CEFR_BANDS:
                raise ValueError("cefr_band must be one of A0, A1, A2, B1, B2, C1, or C2")
        if "text_scale" in clean and not 0.8 <= float(clean["text_scale"]) <= 2.0:
            raise ValueError("text_scale must be between 0.8 and 2.0")
        if "theme" in clean and clean["theme"] not in {"", "light", "dark"}:
            raise ValueError("theme must be light, dark, or empty")
        if "focus_status" in clean and clean["focus_status"] not in {
            "available",
            "busy",
        }:
            raise ValueError("focus_status must be available or busy")
        if "avatar_preset_id" in clean:
            # An empty string is the deliberate "no avatar" state. Beyond that
            # this only guards shape, not membership: the catalogue of preset
            # ids lives in the frontend, and a second copy here would drift.
            preset = str(clean["avatar_preset_id"])
            if preset and not re.fullmatch(r"[a-z0-9-]{1,64}", preset):
                raise ValueError(
                    "avatar_preset_id must be up to 64 lowercase letters, digits or hyphens"
                )
            needed = avatar_threshold(preset)
            if self.total_xp() < needed:
                raise ValueError(f"This avatar has an extra that unlocks at {needed} XP")
            steps = avatar_steps(preset)
            if steps and self.word_steps() < steps:
                raise ValueError(f"This avatar holds a trophy that is won at {steps} word steps")
            clean["avatar_preset_id"] = preset
        for field, kind in (
            ("avatar_frame_id", "frame-"),
            ("profile_phrase_id", "phrase-"),
            ("profile_scene_id", "scene-"),
            ("profile_emblem_id", "emblem-"),
            ("name_style_id", "name-"),
            ("level_medal_id", "medal-"),
            ("celebration_id", "party-"),
        ):
            if clean.get(field):
                clean[field] = str(clean[field])
                if not clean[field].startswith(kind):
                    raise ValueError(f"{field} must name a {kind[:-1]}")
                needed = reward_threshold(clean[field])
                if self.total_xp() < needed:
                    raise ValueError(f"This {kind[:-1]} unlocks at {needed} XP")
        if "cloud_consent" in clean:
            clean["cloud_consent"] = int(bool(clean["cloud_consent"]))
        if "onboarding_step" in clean and not 0 <= int(clean["onboarding_step"]) <= 4:
            raise ValueError("onboarding_step must be between 0 and 4")
        if "first_steps_step" in clean and not 0 <= int(clean["first_steps_step"]) <= 5:
            raise ValueError("first_steps_step must be between 0 and 5")
        for boolean_field in (
            "onboarding_completed",
            "first_steps_completed",
        ):
            if boolean_field in clean:
                clean[boolean_field] = int(bool(clean[boolean_field]))

        # Keep the v2.3 boolean contract synchronized for old clients and old
        # exports while exposing three explicit modes to current clients.
        if "learner_mode" in clean:
            clean["guided_mode"] = int(clean["learner_mode"] == "guided")
        elif "guided_mode" in clean:
            guided = bool(clean["guided_mode"])
            clean["guided_mode"] = int(guided)
            clean["learner_mode"] = "guided" if guided else "explorer"

        # Keep the historical profile field readable by v2.5 clients while the
        # learning core uses the explicit CEFR-aligned band.
        if "cefr_band" in clean:
            clean["hebrew_level"] = clean["cefr_band"]
        elif "hebrew_level" in clean:
            legacy_level = str(clean["hebrew_level"]).upper()
            if legacy_level in CEFR_BANDS:
                clean["hebrew_level"] = legacy_level
                clean["cefr_band"] = legacy_level

        with self.database.transaction() as connection:
            if clean:
                columns = ", ".join(f"{key} = ?" for key in clean)
                values = list(clean.values())
                connection.execute(
                    f"UPDATE profiles SET {columns}, updated_at = ? WHERE id = 1",
                    (*values, iso_now()),
                )
            if "goals" in payload:
                # An explicit list represents the complete active goal set.
                connection.execute("UPDATE goals SET is_active = 0 WHERE profile_id = 1")
            for goal in payload.get("goals", []) or []:
                goal_type = str(goal.get("goal_type", "")).strip()
                if not goal_type:
                    continue
                weight = max(0.0, min(1.0, float(goal.get("weight", 0))))
                connection.execute(
                    """
                    INSERT INTO goals(profile_id, goal_type, weight, is_active, target_date)
                    VALUES(1, ?, ?, ?, ?)
                    ON CONFLICT(profile_id, goal_type) DO UPDATE SET
                        weight = excluded.weight,
                        is_active = excluded.is_active,
                        target_date = excluded.target_date
                    """,
                    (
                        goal_type,
                        weight,
                        int(bool(goal.get("is_active", True))),
                        goal.get("target_date"),
                    ),
                )
        return self.get_profile()

    def notification_preferences(self) -> dict[str, Any]:
        """Return the learner's opt-in reminder policy, creating safe defaults lazily."""
        now = iso_now()
        with self.database.transaction() as connection:
            connection.execute(
                """
                INSERT OR IGNORE INTO notification_preferences(
                    profile_id, enabled, preferred_time, timezone,
                    quiet_hours_start, quiet_hours_end, max_daily,
                    created_at, updated_at
                ) VALUES(1, 0, '19:00', 'Asia/Jerusalem', '22:00', '08:00', 1, ?, ?)
                """,
                (now, now),
            )
            row = connection.execute(
                "SELECT * FROM notification_preferences WHERE profile_id = 1"
            ).fetchone()
        if row is None:
            raise sqlite3.DatabaseError("Notification preferences could not be initialized")
        return dict(row)

    def update_notification_preferences(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Validate and persist a quiet, maximum-once-daily reminder policy."""
        allowed = {
            "enabled",
            "preferred_time",
            "timezone",
            "quiet_hours_start",
            "quiet_hours_end",
        }
        clean = {key: value for key, value in payload.items() if key in allowed}
        for time_field in ("preferred_time", "quiet_hours_start", "quiet_hours_end"):
            if time_field in clean:
                clean[time_field] = self._validate_clock_time(str(clean[time_field]), time_field)
        if "timezone" in clean:
            timezone_name = str(clean["timezone"]).strip()
            try:
                ZoneInfo(timezone_name)
            except (KeyError, ValueError) as error:
                raise ValueError("timezone must be a valid IANA timezone") from error
            clean["timezone"] = timezone_name
        if "enabled" in clean:
            clean["enabled"] = int(bool(clean["enabled"]))

        self.notification_preferences()
        if clean:
            with self.database.transaction() as connection:
                columns = ", ".join(f"{key} = ?" for key in clean)
                connection.execute(
                    f"""
                    UPDATE notification_preferences
                    SET {columns}, updated_at = ?
                    WHERE profile_id = 1
                    """,
                    (*clean.values(), iso_now()),
                )
        return self.notification_preferences()

    def personalization_profile(self) -> dict[str, Any]:
        """Return the derived coach model and a reviewable recent-feedback summary."""
        with self.database.transaction() as connection:
            state = self._ensure_learner_model_state(connection)
            recent = [
                {
                    **dict(row),
                    "useful": (
                        None if row["useful"] is None else bool(row["useful"])
                    ),
                    "relevant": (
                        None
                        if row["relevance"] is None
                        else row["relevance"] == "relevant"
                    ),
                    "context": json.loads(row["context_json"]),
                }
                for row in connection.execute(
                    """
                    SELECT feedback_key, target_type, target_key, useful,
                           difficulty, relevance, note, context_json, created_at
                    FROM learning_feedback
                    ORDER BY created_at DESC, id DESC
                    LIMIT 50
                    """
                ).fetchall()
            ]
        return {
            "state": state,
            "recent_feedback": recent,
            "transparency": {
                "model": "bounded-deterministic-v1",
                "free_form_generation": False,
                "single_response_can_dominate": False,
                "difficulty_delta_limit": 0.08,
                "context_weight_delta_limit": 0.06,
                "reset_deletes_learning_progress": False,
            },
        }

    def coach_learner_context(self) -> dict[str, Any]:
        """Return one bounded evidence snapshot for deterministic example selection."""
        with self.database.transaction() as connection:
            profile = connection.execute(
                "SELECT * FROM profiles WHERE id = 1"
            ).fetchone()
            if profile is None:
                raise KeyError("Local profile is not initialized")
            goals = [
                str(row["goal_type"])
                for row in connection.execute(
                    """
                    SELECT goal_type
                    FROM goals
                    WHERE profile_id = 1 AND is_active = 1
                    ORDER BY weight DESC, goal_type
                    LIMIT 10
                    """
                ).fetchall()
            ]
            known_words = [
                str(row["hebrew_text"])
                for row in connection.execute(
                    """
                    SELECT i.hebrew_text
                    FROM learning_items i
                    LEFT JOIN review_state r ON r.item_id = i.id
                    LEFT JOIN skill_mastery m ON m.concept_key = 'item:' || i.id
                    WHERE i.archived_at IS NULL
                      AND (
                          COALESCE(r.repetitions, 0) > 0
                          OR COALESCE(m.observations, 0) > 0
                          OR EXISTS (
                              SELECT 1
                              FROM attempts a
                              WHERE a.item_id = i.id
                          )
                          OR EXISTS (
                              SELECT 1
                              FROM learning_core_attempts lca
                              WHERE lca.item_id = i.id
                          )
                      )
                    ORDER BY i.updated_at DESC, i.id DESC
                    LIMIT 500
                    """
                ).fetchall()
            ]
            error_counts = {
                str(row["mistake_category"]): int(row["count"])
                for row in connection.execute(
                    """
                    SELECT mistake_category, COUNT(*) AS count
                    FROM attempts
                    WHERE mistake_category IS NOT NULL
                    GROUP BY mistake_category
                    """
                ).fetchall()
            }
            performance = connection.execute(
                """
                WITH evidence AS (
                    SELECT confidence, response_ms
                    FROM attempts
                    UNION ALL
                    SELECT confidence, response_ms
                    FROM learning_core_attempts
                    WHERE evidence_kind IN ('unassisted', 'correction_uptake')
                )
                SELECT AVG(confidence) AS confidence,
                       AVG(response_ms) AS response_ms
                FROM evidence
                """
            ).fetchone()
            repetitions = int(
                connection.execute(
                    "SELECT COALESCE(SUM(repetitions), 0) FROM review_state"
                ).fetchone()[0]
            )
            learner_state = self._ensure_learner_model_state(connection)
        return {
            "level": str(profile["cefr_band"]),
            "mode": str(profile["learner_mode"]),
            "goals": goals,
            "known_words": known_words,
            "error_counts": error_counts,
            "confidence": round(float(performance["confidence"] or 3), 2),
            "response_ms": round(float(performance["response_ms"] or 4_000)),
            "repetitions": repetitions,
            "learner_state": learner_state,
        }

    def coach_speaking_target(
        self,
        target_text: str,
        *,
        source_label: str | None = None,
    ) -> dict[str, Any]:
        """Resolve an exact, server-derived learning-item link for coach speech.

        A dictionary source identity wins when it resolves to exactly one active
        item with the same normalized Hebrew. Otherwise, a unique exact-text
        match may be used. Ambiguous or absent matches remain deliberately
        unlinked; pronunciation evidence can still be recorded without changing
        mastery.
        """
        normalized_target = normalize_hebrew(target_text)
        if not normalized_target:
            raise ValueError("Coach speaking target must contain Hebrew text")
        normalized_source = str(source_label or "").strip()
        with self.database.transaction() as connection:
            if normalized_source:
                source_matches = connection.execute(
                    """
                    SELECT id
                    FROM learning_items
                    WHERE source_label = ?
                      AND normalized_text = ?
                      AND archived_at IS NULL
                    ORDER BY id
                    LIMIT 2
                    """,
                    (normalized_source, normalized_target),
                ).fetchall()
                if len(source_matches) == 1:
                    return {
                        "text": target_text,
                        "normalized_text": normalized_target,
                        "learning_item_id": int(source_matches[0]["id"]),
                        "concept_key": normalized_source,
                        "link_resolution": "exact_source",
                    }

            exact_matches = connection.execute(
                """
                SELECT id
                FROM learning_items
                WHERE normalized_text = ? AND archived_at IS NULL
                ORDER BY id
                LIMIT 2
                """,
                (normalized_target,),
            ).fetchall()
            linked_item_id = (
                int(exact_matches[0]["id"]) if len(exact_matches) == 1 else None
            )
        return {
            "text": target_text,
            "normalized_text": normalized_target,
            "learning_item_id": linked_item_id,
            "concept_key": normalized_source or None,
            "link_resolution": (
                "unique_exact_text" if linked_item_id is not None else None
            ),
        }

    def record_learning_feedback(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Record idempotent explicit feedback and apply one bounded model update."""
        feedback_key = str(payload.get("feedback_key", "")).strip()
        target_type = str(payload.get("target_type", "")).strip()
        target_key = str(payload.get("target_key", "")).strip()
        if not feedback_key or not target_key:
            raise ValueError("feedback_key and target_key are required")
        if target_type not in {"example", "recommendation", "exercise", "coach_card"}:
            raise ValueError("target_type is not supported")
        note_value = payload.get("note")
        note = str(note_value).strip() if note_value is not None else None
        if note is not None and len(note) > 500:
            raise ValueError("note must not exceed 500 characters")
        difficulty_aliases = {
            "too_easy": "too_easy",
            "appropriate": "right",
            "right": "right",
            "too_difficult": "too_hard",
            "too_hard": "too_hard",
        }
        raw_difficulty = payload.get("difficulty")
        difficulty = (
            difficulty_aliases.get(str(raw_difficulty))
            if raw_difficulty is not None
            else None
        )
        if raw_difficulty is not None and difficulty is None:
            raise ValueError("difficulty must be too_easy, appropriate, or too_difficult")
        context = str(payload.get("context", "")).strip() or None
        pattern_id = str(payload.get("pattern_id", "")).strip() or None
        feedback_data = {
            "useful": payload.get("useful"),
            "difficulty": difficulty,
            "relevant": payload.get("relevant"),
            "context": context,
            "pattern_id": pattern_id,
            "note": note,
        }
        canonical = {
            "target_type": target_type,
            "target_key": target_key,
            **feedback_data,
        }
        request_hash = hashlib.sha256(
            json.dumps(
                canonical,
                ensure_ascii=False,
                sort_keys=True,
                separators=(",", ":"),
            ).encode("utf-8")
        ).hexdigest()
        now = iso_now()
        with self.database.transaction() as connection:
            existing = connection.execute(
                """
                SELECT request_hash
                FROM learning_feedback
                WHERE feedback_key = ?
                """,
                (feedback_key,),
            ).fetchone()
            state = self._ensure_learner_model_state(connection)
            if existing is not None:
                if not hmac.compare_digest(str(existing["request_hash"]), request_hash):
                    raise ValueError(
                        "feedback_key was already used for a different response"
                    )
                return {
                    "feedback_key": feedback_key,
                    "replayed": True,
                    "state": state,
                    "changes": {},
                    "reasons": {
                        "en": ["This feedback was already recorded."],
                        "es": ["Este feedback ya estaba registrado."],
                        "he": ["המשוב הזה כבר נשמר."],
                    },
                }

            update = apply_feedback(state, feedback_data)
            cursor = connection.execute(
                """
                INSERT INTO learning_feedback(
                    feedback_key, request_hash, target_type, target_key,
                    useful, difficulty, relevance, note, context_json, created_at
                ) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    feedback_key,
                    request_hash,
                    target_type,
                    target_key,
                    (
                        None
                        if payload.get("useful") is None
                        else int(bool(payload["useful"]))
                    ),
                    difficulty,
                    (
                        None
                        if payload.get("relevant") is None
                        else (
                            "relevant"
                            if bool(payload["relevant"])
                            else "not_relevant"
                        )
                    ),
                    note,
                    json.dumps(
                        {"context": context, "pattern_id": pattern_id},
                        ensure_ascii=False,
                    ),
                    now,
                ),
            )
            connection.execute(
                """
                UPDATE learner_model_state
                SET revision = revision + 1,
                    feedback_count = ?,
                    state_json = ?,
                    updated_at = ?
                WHERE profile_id = 1
                """,
                (
                    int(update["state"]["feedback_count"]),
                    json.dumps(update["state"], ensure_ascii=False, sort_keys=True),
                    now,
                ),
            )
            feedback_id = cursor.lastrowid
        return {
            "id": feedback_id,
            "feedback_key": feedback_key,
            "replayed": False,
            **update,
        }

    def reset_personalization(self) -> dict[str, Any]:
        """Reset only derived coach weights; vocabulary and evidence remain untouched."""
        clean_state = reset_learner_model().to_dict()
        now = iso_now()
        with self.database.transaction() as connection:
            self._ensure_learner_model_state(connection)
            connection.execute(
                """
                UPDATE learner_model_state
                SET revision = revision + 1,
                    feedback_count = 0,
                    state_json = ?,
                    updated_at = ?
                WHERE profile_id = 1
                """,
                (json.dumps(clean_state, sort_keys=True), now),
            )
        return {
            "state": clean_state,
            "feedback_history_retained": True,
            "vocabulary_retained": True,
            "sessions_retained": True,
            "progress_retained": True,
        }

    @staticmethod
    def _ensure_learner_model_state(connection: sqlite3.Connection) -> dict[str, Any]:
        """Create and decode one bounded derived learner model."""
        row = connection.execute(
            "SELECT * FROM learner_model_state WHERE profile_id = 1"
        ).fetchone()
        if row is None:
            now = iso_now()
            clean = reset_learner_model().to_dict()
            connection.execute(
                """
                INSERT INTO learner_model_state(
                    profile_id, revision, feedback_count, state_json, updated_at
                ) VALUES(1, 0, 0, ?, ?)
                """,
                (json.dumps(clean, sort_keys=True), now),
            )
            return clean
        try:
            state = json.loads(row["state_json"])
        except (TypeError, json.JSONDecodeError) as error:
            raise sqlite3.DatabaseError("Learner model state is invalid JSON") from error
        if not isinstance(state, dict):
            raise sqlite3.DatabaseError("Learner model state must be a JSON object")
        return cast(dict[str, Any], state)

    @staticmethod
    def _validate_clock_time(value: str, field_name: str) -> str:
        """Normalize a 24-hour ``HH:MM`` value used by notification scheduling."""
        try:
            parsed = datetime.strptime(value.strip(), "%H:%M")
        except ValueError as error:
            raise ValueError(f"{field_name} must use 24-hour HH:MM format") from error
        return parsed.strftime("%H:%M")

    def progress(self) -> dict[str, Any]:
        """Return mastery, accuracy, error, and activity trends.

        Returns:
            JSON-ready progress summary.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); "modalities" in repo.progress()
            True
        """
        # The same rules as the word registry, so both screens always show the same counts.
        memory = self.registry_items(limit=1)["summary"]
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            modality_rows = connection.execute(
                """
                WITH meaningful_evidence AS (
                    SELECT modality, is_correct, confidence, response_ms, 'legacy' AS source
                    FROM attempts
                    UNION ALL
                    SELECT skill_dimension AS modality, is_correct, confidence,
                           response_ms, 'learning_core' AS source
                    FROM learning_core_attempts
                    WHERE evidence_kind IN ('unassisted', 'correction_uptake')
                )
                SELECT modality, COUNT(*) AS attempts, AVG(is_correct) AS accuracy,
                       AVG(confidence) AS confidence, AVG(response_ms) AS response_ms,
                       SUM(CASE WHEN source = 'legacy' THEN 1 ELSE 0 END) AS legacy_attempts,
                       SUM(CASE WHEN source = 'learning_core' THEN 1 ELSE 0 END)
                           AS learning_core_attempts
                FROM meaningful_evidence
                GROUP BY modality
                ORDER BY attempts DESC, modality
                """
            ).fetchall()
            mistake_rows = connection.execute(
                """
                SELECT mistake_category, COUNT(*) AS count
                FROM attempts
                WHERE mistake_category IS NOT NULL
                GROUP BY mistake_category
                ORDER BY count DESC
                LIMIT 10
                """
            ).fetchall()
            activity_rows = connection.execute(
                """
                WITH practice_events AS (
                    SELECT created_at, is_correct, 1 AS meaningful
                    FROM attempts
                    WHERE created_at >= ?
                    UNION ALL
                    SELECT created_at, is_correct,
                           CASE
                               WHEN evidence_kind IN ('unassisted', 'correction_uptake') THEN 1
                               ELSE 0
                           END AS meaningful
                    FROM learning_core_attempts
                    WHERE created_at >= ?
                )
                SELECT substr(created_at, 1, 10) AS day,
                       SUM(meaningful) AS attempts,
                       SUM(CASE WHEN meaningful = 1 THEN is_correct ELSE 0 END) AS correct,
                       COUNT(*) AS practice_events,
                       SUM(CASE WHEN meaningful = 0 THEN 1 ELSE 0 END)
                           AS assisted_or_exposure_events
                FROM practice_events
                GROUP BY day
                ORDER BY day
                """,
                (
                    (utc_now() - timedelta(days=35)).isoformat(timespec="seconds"),
                    (utc_now() - timedelta(days=35)).isoformat(timespec="seconds"),
                ),
            ).fetchall()
            mastery_rows = connection.execute(
                """
                SELECT concept_key, recognition, production, listening,
                       speaking, pointed_reading, unpointed_reading,
                       contextual_transfer, observations, updated_at
                FROM skill_mastery
                ORDER BY updated_at DESC
                LIMIT 100
                """
            ).fetchall()
            activity_log_rows = connection.execute(
                """
                SELECT e.id, e.event_type, e.entity_type, e.entity_id,
                       e.payload_json, e.created_at, i.hebrew_text,
                       (
                           SELECT COALESCE(SUM(x.amount), 0)
                           FROM xp_ledger x
                           WHERE x.source_type = e.entity_type
                             AND x.source_id = e.entity_id
                             AND x.created_at = e.created_at
                       ) AS linked_xp
                FROM user_events e
                LEFT JOIN learning_items i
                  ON e.entity_type = 'learning_item'
                 AND CAST(i.id AS TEXT) = e.entity_id
                WHERE e.event_type IN (
                    'item_created',
                    'review_submitted',
                    'learning_core_attempted',
                    'pronunciation_scored',
                    'mission_completed'
                )
                ORDER BY e.created_at DESC, e.id DESC
                LIMIT 30
                """
            ).fetchall()
            activity_log: list[dict[str, Any]] = []
            for row in activity_log_rows:
                try:
                    metadata = json.loads(row["payload_json"] or "{}")
                except (TypeError, json.JSONDecodeError):
                    metadata = {}
                safe_details: dict[str, Any] = {}
                if row["event_type"] == "item_created":
                    safe_details = {"xp_awarded": max(0, int(row["linked_xp"] or 0))}
                elif row["event_type"] == "review_submitted":
                    safe_details = {
                        "correct": bool(metadata.get("correct", False)),
                        "modality": str(metadata.get("modality", "recognition")),
                        "xp_awarded": max(0, int(metadata.get("xp_awarded", 0) or 0)),
                    }
                elif row["event_type"] == "learning_core_attempted":
                    evidence_kind = str(metadata.get("evidence_kind", "exposure"))
                    safe_details = {
                        "phase": str(metadata.get("phase", "encounter")),
                        "skill_dimension": str(
                            metadata.get("skill_dimension", "recognition")
                        ),
                        "evidence_kind": evidence_kind,
                        "reading_support": str(
                            metadata.get("reading_support", "full_niqqud")
                        ),
                        "xp_awarded": 0,
                    }
                    if evidence_kind != "exposure":
                        safe_details["correct"] = bool(metadata.get("correct", False))
                elif row["event_type"] == "pronunciation_scored":
                    safe_details = {
                        "score": max(0, min(100, int(metadata.get("score", 0) or 0))),
                        "xp_awarded": max(0, int(metadata.get("xp_awarded", 0) or 0)),
                    }
                elif row["event_type"] == "mission_completed":
                    safe_details = {
                        "success": bool(metadata.get("success", False)),
                        "xp_awarded": max(0, int(metadata.get("xp", 0) or 0)),
                    }
                activity_log.append(
                    {
                        "id": int(row["id"]),
                        "type": str(row["event_type"]),
                        "source": str(row["entity_type"] or "learning"),
                        "source_id": row["entity_id"],
                        "hebrew_text": row["hebrew_text"],
                        "details": safe_details,
                        "created_at": str(row["created_at"]),
                    }
                )
            return {
                "modalities": [
                    {
                        "modality": row["modality"],
                        "attempts": int(row["attempts"]),
                        "accuracy": round(float(row["accuracy"] or 0), 4),
                        "confidence": round(float(row["confidence"] or 0), 2),
                        "average_response_ms": round(float(row["response_ms"] or 0)),
                        "legacy_attempts": int(row["legacy_attempts"]),
                        "learning_core_attempts": int(row["learning_core_attempts"]),
                    }
                    for row in modality_rows
                ],
                "mistakes": [dict(row) for row in mistake_rows],
                "activity": [dict(row) for row in activity_rows],
                "activity_log": activity_log,
                "mastery": [dict(row) for row in mastery_rows],
                "memory": memory,
                "alphabet": self._alphabet_summary(connection),
                "retention_checkpoints": self._retention_checkpoints(connection),
                "streak_days": self._calculate_streak(connection),
            }
        finally:
            if should_close:
                connection.close()

    def total_xp(self) -> int:
        """Return the learner's lifetime experience from the ledger.

        Returns:
            Sum of every award.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.total_xp()
            0
        """
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            return self._total_xp(connection)
        finally:
            if should_close:
                connection.close()

    def word_steps(self) -> int:
        """Return how many levels the learner's words have gained together, which is what wins trophies.

        Returns:
            Sum of every word's level.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.word_steps()
            0
        """
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            return self._word_steps(connection)
        finally:
            if should_close:
                connection.close()

    def gamification_status(self) -> dict[str, Any]:
        """Return XP, achievement definitions, unlock state, and streak.

        Returns:
            Complete gamification status.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); repo.gamification_status()["xp"]["level"]
            1
        """
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            total_xp = self._total_xp(connection)
            word_steps = self._word_steps(connection)
            today = utc_now().date()
            metrics = self._metrics(connection)
            unlocked = {
                row["achievement_key"]: dict(row)
                for row in connection.execute("SELECT * FROM unlocked_achievements").fetchall()
            }
            ledger = [
                dict(row)
                for row in connection.execute(
                    "SELECT * FROM xp_ledger ORDER BY created_at DESC LIMIT 30"
                ).fetchall()
            ]
            return {
                "xp": {"total": total_xp, **level_progress(total_xp)},
                "streak_days": self._calculate_streak(connection),
                "achievements": [
                    {
                        **asdict(definition),
                        "unlocked": definition.key in unlocked,
                        "unlocked_at": unlocked.get(definition.key, {}).get("unlocked_at"),
                        "current_value": metrics.get(definition.metric, 0),
                        "progress_percent": (
                            100.0
                            if definition.key in unlocked
                            else min(
                                100.0,
                                round(
                                    metrics.get(definition.metric, 0)
                                    / definition.threshold
                                    * 100,
                                    1,
                                ),
                            )
                        ),
                        "remaining": (
                            0
                            if definition.key in unlocked
                            else max(
                                0,
                                definition.threshold
                                - metrics.get(definition.metric, 0),
                            )
                        ),
                    }
                    for definition in ACHIEVEMENTS
                ],
                "recent_ledger": ledger,
                "word_steps": word_steps,
                "rewards": reward_shelf(total_xp, word_steps),
                "daily_tasks": {
                    **self._daily_chest(connection, today),
                    "tasks": self._daily_tasks(connection, today),
                },
            }
        finally:
            if should_close:
                connection.close()

    def log_event(
        self,
        event_type: str,
        *,
        entity_type: str | None = None,
        entity_id: str | None = None,
        payload: dict[str, Any] | None = None,
        xp_action: XPAction | None = None,
    ) -> None:
        """Append a bounded user event and optional XP award.

        Args:
            event_type: Stable event name.
            entity_type: Optional entity family.
            entity_id: Optional entity ID.
            payload: Small JSON metadata mapping.
            xp_action: Optional XP action.

        Returns:
            None.

        Raises:
            ValueError: If event type is empty.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); repo.log_event("dictionary_lookup")
        """
        if not event_type.strip():
            raise ValueError("event_type is required")
        metadata = payload or {}
        encoded = json.dumps(metadata, ensure_ascii=False)
        if len(encoded) > 20_000:
            raise ValueError("event payload is too large")
        with self.database.transaction() as connection:
            connection.execute(
                """
                INSERT INTO user_events(
                    event_type, entity_type, entity_id, payload_json, created_at
                ) VALUES(?, ?, ?, ?, ?)
                """,
                (event_type, entity_type, entity_id, encoded, iso_now()),
            )
            if xp_action is not None:
                self._award_xp(
                    connection,
                    xp_action,
                    entity_type or "event",
                    entity_id or event_type,
                )

    def create_mission(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Create a real-life Hebrew mission.

        Args:
            payload: Mission text, context, item, and scheduled date.

        Returns:
            Created mission.

        Raises:
            ValueError: If mission text is absent.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); repo.create_mission({"mission_text": "Say תודה"})["id"]
            1
        """
        mission_text = str(payload.get("mission_text", "")).strip()
        if not mission_text:
            raise ValueError("mission_text is required")
        now = iso_now()
        with self.database.transaction() as connection:
            cursor = connection.execute(
                """
                INSERT INTO missions(
                    item_id, mission_text, context_label, scheduled_for, created_at
                ) VALUES(?, ?, ?, ?, ?)
                """,
                (
                    payload.get("item_id"),
                    mission_text,
                    payload.get("context_label", "daily_life"),
                    payload.get("scheduled_for"),
                    now,
                ),
            )
            mission_id_raw = cursor.lastrowid
            if mission_id_raw is None:
                raise sqlite3.DatabaseError("SQLite did not return a mission ID")
            mission_id = int(mission_id_raw)
        return self.get_mission(mission_id)

    def get_mission(self, mission_id: int) -> dict[str, Any]:
        """Return one mission.

        Args:
            mission_id: Mission ID.

        Returns:
            Mission dictionary.

        Raises:
            KeyError: If mission does not exist.

        Example:
            Used by mission creation and completion.
        """
        connection = self.database.connect()
        should_close = str(self.database.path) != ":memory:"
        try:
            row = connection.execute(
                "SELECT * FROM missions WHERE id = ?", (mission_id,)
            ).fetchone()
            if row is None:
                raise KeyError(f"Mission {mission_id} not found")
            return dict(row)
        finally:
            if should_close:
                connection.close()

    def complete_mission(self, mission_id: int, payload: dict[str, Any]) -> dict[str, Any]:
        """Complete a mission and reward real-life use and reflection.

        Args:
            mission_id: Mission ID.
            payload: Success, confidence, and reflection.

        Returns:
            Updated mission and XP status.

        Raises:
            KeyError: If mission does not exist.
            ValueError: If confidence is invalid.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo.ensure_default_profile(); mission = repo.create_mission({"mission_text": "Say תודה"})
            >>> repo.complete_mission(mission["id"], {"success": True, "confidence_after": 4})["mission"]["success"]
            1
        """
        confidence = int(payload.get("confidence_after", 3))
        if not 1 <= confidence <= 5:
            raise ValueError("confidence_after must be between 1 and 5")
        with self.database.transaction() as connection:
            stored = connection.execute(
                "SELECT completed_at FROM missions WHERE id = ?", (mission_id,)
            ).fetchone()
            if stored is None:
                raise KeyError(f"Mission {mission_id} not found")
            if stored["completed_at"] is not None:
                # A mission pays once. Sending it again returns it as it is.
                total_xp = self._total_xp(connection)
                return {
                    "mission": self.get_mission(mission_id),
                    "xp_awarded": 0,
                    "xp": {"total": total_xp, **level_progress(total_xp)},
                }
            success = bool(payload.get("success", False))
            now = iso_now()
            connection.execute(
                """
                UPDATE missions
                SET completed_at = ?, success = ?, confidence_after = ?, reflection = ?
                WHERE id = ?
                """,
                (
                    now,
                    int(success),
                    confidence,
                    payload.get("reflection"),
                    mission_id,
                ),
            )
            xp = self._award_xp(connection, XPAction.REAL_LIFE_MISSION, "mission", str(mission_id))
            if success:
                xp += self._award_xp(
                    connection, XPAction.REAL_LIFE_SUCCESS, "mission", str(mission_id)
                )
            if str(payload.get("reflection", "")).strip():
                xp += self._award_xp(connection, XPAction.REFLECTION, "mission", str(mission_id))
            connection.execute(
                """
                INSERT INTO user_events(
                    event_type, entity_type, entity_id, payload_json, created_at
                ) VALUES('mission_completed', 'mission', ?, ?, ?)
                """,
                (str(mission_id), json.dumps({"success": success, "xp": xp}), now),
            )
            total_xp = self._total_xp(connection)
        return {
            "mission": self.get_mission(mission_id),
            "xp_awarded": xp,
            "xp": {"total": total_xp, **level_progress(total_xp)},
        }

    @staticmethod
    def _resolve_pronunciation_item(
        connection: Any,
        *,
        normalized_target: str,
        requested_item_id: int | None,
    ) -> int | None:
        """Resolve a safe learning-item link for pronunciation evidence."""
        if requested_item_id is not None:
            row = connection.execute(
                """
                SELECT id, normalized_text, hebrew_with_niqqud
                FROM learning_items
                WHERE id = ? AND archived_at IS NULL
                """,
                (requested_item_id,),
            ).fetchone()
            if row is None:
                raise KeyError(f"Learning item {requested_item_id} not found")
            # Pointed spelling often drops a vowel letter (מאד for מאוד): both name the same word.
            spellings = {
                str(row["normalized_text"]),
                normalize_hebrew(str(row["hebrew_with_niqqud"] or "")),
            }
            if normalized_target not in spellings:
                raise ValueError("Pronunciation target does not match the selected learning item")
            return int(row["id"])

        matches = connection.execute(
            """
            SELECT id
            FROM learning_items
            WHERE normalized_text = ? AND archived_at IS NULL
            ORDER BY id
            LIMIT 2
            """,
            (normalized_target,),
        ).fetchall()
        return int(matches[0]["id"]) if len(matches) == 1 else None

    @staticmethod
    def _update_item_mastery(
        connection: Any,
        *,
        item_id: int,
        modality: str,
        is_correct: bool,
        confidence: int,
        response_ms: int,
        hints_used: int,
        updated_at: str,
    ) -> MasteryState:
        """Update one learning item's mastery inside an existing transaction."""
        concept_key = f"item:{item_id}"
        mastery_row = connection.execute(
            "SELECT * FROM skill_mastery WHERE concept_key = ?", (concept_key,)
        ).fetchone()
        previous_mastery = MasteryState(
            recognition=float(mastery_row["recognition"]) if mastery_row else 0.0,
            production=float(mastery_row["production"]) if mastery_row else 0.0,
            listening=float(mastery_row["listening"]) if mastery_row else 0.0,
            speaking=float(mastery_row["speaking"]) if mastery_row else 0.0,
            pointed_reading=float(mastery_row["pointed_reading"]) if mastery_row else 0.0,
            unpointed_reading=(
                float(mastery_row["unpointed_reading"]) if mastery_row else 0.0
            ),
            contextual_transfer=(
                float(mastery_row["contextual_transfer"]) if mastery_row else 0.0
            ),
            observations=int(mastery_row["observations"]) if mastery_row else 0,
        )
        mastery = update_mastery(
            previous_mastery,
            modality=modality,
            is_correct=is_correct,
            confidence=confidence,
            response_ms=response_ms,
            hints_used=hints_used,
        )
        connection.execute(
            """
            INSERT INTO skill_mastery(
                concept_key, concept_type, recognition, production,
                listening, speaking, pointed_reading, unpointed_reading,
                contextual_transfer, observations, updated_at
            ) VALUES(?, 'learning_item', ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(concept_key) DO UPDATE SET
                recognition = excluded.recognition,
                production = excluded.production,
                listening = excluded.listening,
                speaking = excluded.speaking,
                pointed_reading = excluded.pointed_reading,
                unpointed_reading = excluded.unpointed_reading,
                contextual_transfer = excluded.contextual_transfer,
                observations = excluded.observations,
                updated_at = excluded.updated_at
            """,
            (
                concept_key,
                mastery.recognition,
                mastery.production,
                mastery.listening,
                mastery.speaking,
                mastery.pointed_reading,
                mastery.unpointed_reading,
                mastery.contextual_transfer,
                mastery.observations,
                updated_at,
            ),
        )
        return mastery

    def _build_practice_plan(
        self,
        connection: sqlite3.Connection,
        catalog: Sequence[Mapping[str, Any]] = (),
    ) -> dict[str, Any]:
        """Build a daily plan from due/important learner items and reviewed fallbacks."""
        profile = connection.execute(
            "SELECT cefr_band, learner_mode, daily_minutes FROM profiles WHERE id = 1"
        ).fetchone()
        if profile is None:
            raise KeyError("Local profile is not initialized")
        rows = connection.execute(
            """
            SELECT i.id AS item_id,
                   'item:' || i.id AS concept_key,
                   CASE
                       WHEN upper(COALESCE(p.cefr_band, 'A0')) = 'A0'
                           THEN 'a0.first_sentences'
                       WHEN upper(p.cefr_band) = 'A1'
                           THEN 'a1.daily_life'
                       WHEN upper(p.cefr_band) = 'A2'
                           THEN 'a2.conversation'
                       WHEN upper(p.cefr_band) = 'B1'
                           THEN 'b1.work_laboratory'
                       ELSE 'b2.personal_laboratory'
                   END AS lesson_key,
                   i.hebrew_text,
                   i.hebrew_with_niqqud,
                   i.transliteration,
                   i.translation_en,
                   i.translation_es,
                   i.priority,
                   i.context_label,
                   r.due_at,
                   r.repetitions,
                   CASE WHEN r.due_at IS NOT NULL AND r.due_at <= ? THEN 1 ELSE 0 END
                       AS due_now,
                   COALESCE(evidence.recent_accuracy, 0.5) AS recent_accuracy,
                   COALESCE(evidence.average_response_ms, 0) AS average_response_ms,
                   COALESCE(evidence.average_confidence, 3) AS average_confidence,
                   evidence.mistake_focus,
                   CASE
                       WHEN lower(i.context_label) = lower(COALESCE(primary_goal.goal_type, ''))
                           THEN 1
                       ELSE 0
                   END AS goal_alignment,
                   CASE
                       WHEN julianday(?) - julianday(i.created_at) BETWEEN 0 AND 7
                           THEN 1
                       ELSE 0
                   END AS fresh,
                   'personal' AS source
            FROM learning_items i
            JOIN profiles p ON p.id = 1
            LEFT JOIN review_state r ON r.item_id = i.id
            LEFT JOIN (
                SELECT item_id,
                       AVG(is_correct) AS recent_accuracy,
                       AVG(response_ms) AS average_response_ms,
                       AVG(confidence) AS average_confidence,
                       MAX(CASE WHEN is_correct = 0 THEN mistake_category END)
                           AS mistake_focus
                FROM attempts
                GROUP BY item_id
            ) evidence ON evidence.item_id = i.id
            LEFT JOIN (
                SELECT goal_type
                FROM goals
                WHERE profile_id = 1 AND is_active = 1
                ORDER BY weight DESC, goal_type ASC
                LIMIT 1
            ) primary_goal ON 1 = 1
            WHERE i.archived_at IS NULL
            ORDER BY
                CASE WHEN r.due_at IS NOT NULL AND r.due_at <= ? THEN 0 ELSE 1 END,
                i.priority DESC,
                COALESCE(r.due_at, i.created_at) ASC,
                i.id ASC
            LIMIT 12
            """,
            (iso_now(), iso_now(), iso_now()),
        ).fetchall()
        candidates = [dict(row) for row in rows]
        if not catalog:
            return LocalLearningEngine().build_daily_plan(dict(profile), candidates)

        by_word = {normalize_hebrew(str(concept["hebrew_text"])): concept for concept in catalog}
        for candidate in candidates:
            # A saved word keeps the picture and lesson of its reviewed entry.
            reviewed = by_word.get(normalize_hebrew(str(candidate["hebrew_text"])))
            if reviewed is not None:
                for field in (
                    "dictionary_entry_id",
                    "lesson_key",
                    "visual_id",
                    "visual",
                    "example",
                    "level",
                    "theme",
                ):
                    candidate[field] = reviewed[field]
        known = {
            str(by_word[str(row["normalized_text"])]["hebrew_text"])
            for row in connection.execute("SELECT normalized_text FROM learning_items").fetchall()
            if str(row["normalized_text"]) in by_word
        }
        goals = [
            str(row["goal_type"])
            for row in connection.execute(
                """
                SELECT goal_type FROM goals
                WHERE profile_id = 1 AND is_active = 1
                ORDER BY weight DESC, goal_type
                """
            ).fetchall()
        ]
        return LocalLearningEngine().build_daily_plan(
            dict(profile),
            candidates,
            catalog=catalog,
            known_words=known,
            goals=goals,
        )

    def _record_practice_review(
        self,
        connection: sqlite3.Connection,
        *,
        session_id: str,
        plan: dict[str, Any],
        step: Mapping[str, Any],
        answer: Mapping[str, Any],
        successful: bool,
    ) -> int:
        """Schedule the practised word for review and return the XP it earned.

        Only retrieval counts: it is checked against a known answer, once per word. A word
        met for the first time joins the learner's collection here, not when it is shown.
        """
        concept = step.get("concept")
        if step.get("kind") != "retrieval" or not isinstance(concept, dict):
            return 0
        xp_before = self._total_xp(connection)
        item_id = concept.get("item_id")
        entry_id = concept.get("dictionary_entry_id")
        if item_id is None and entry_id is not None:
            source_label = f"dictionary:{int(entry_id)}"
            existing = self._saved_or_restored_item(connection, source_label)
            if existing is not None:
                item_id = int(existing["id"])
            else:
                payload = {
                    **concept,
                    "context_label": "dictionary",
                    "source_label": source_label,
                    "priority": 0.65,
                }
                hebrew_text, normalized = self._validate_item_identity(payload)
                item_id = self._create_item_in_transaction(
                    connection,
                    payload,
                    hebrew_text=hebrew_text,
                    normalized=normalized,
                )
            # Later steps on the same word can now attach their evidence to the item.
            for planned in plan["steps"]:
                planned_concept = planned.get("concept")
                if (
                    isinstance(planned_concept, dict)
                    and planned_concept.get("dictionary_entry_id") == entry_id
                ):
                    planned_concept["item_id"] = item_id
            connection.execute(
                "UPDATE practice_sessions SET plan_json = ? WHERE id = ?",
                (
                    json.dumps(plan, ensure_ascii=False, sort_keys=True, separators=(",", ":")),
                    session_id,
                ),
            )
        if item_id is None:
            return 0
        if (
            connection.execute(
                "SELECT 1 FROM review_state WHERE item_id = ?", (int(item_id),)
            ).fetchone()
            is None
        ):
            return 0
        self._review_in_transaction(
            connection,
            int(item_id),
            {
                "is_correct": successful,
                "confidence": answer.get("confidence") or 3,
                "response_ms": answer.get("response_ms") or 0,
                "hints_used": answer.get("hints_used") or 0,
                "answer_text": answer.get("answer_text"),
                "modality": (
                    "production" if step.get("exercise_type") == "cloze_order" else "recognition"
                ),
                "exercise_type": f"daily_{step.get('exercise_type')}",
            },
        )
        return self._total_xp(connection) - xp_before

    @staticmethod
    def _decode_practice_plan(raw_plan: Any) -> dict[str, Any]:
        """Validate the minimum persisted practice-plan shape."""
        try:
            plan = json.loads(str(raw_plan))
        except json.JSONDecodeError as error:
            raise sqlite3.DatabaseError("Stored practice plan is invalid JSON") from error
        if not isinstance(plan, dict) or not isinstance(plan.get("steps"), list):
            raise sqlite3.DatabaseError("Stored practice plan is invalid")
        return cast(dict[str, Any], plan)

    def _practice_session_payload(
        self,
        connection: sqlite3.Connection,
        session: sqlite3.Row,
    ) -> dict[str, Any]:
        """Build one safe session response from its persisted plan and events."""
        plan = self._decode_practice_plan(session["plan_json"])
        rows = connection.execute(
            """
            SELECT id, step_key, outcome, meaningful, outcome_json, created_at
            FROM practice_step_events
            WHERE session_id = ?
            ORDER BY id ASC
            """,
            (session["id"],),
        ).fetchall()
        events: list[dict[str, Any]] = []
        for row in rows:
            outcome_payload = json.loads(str(row["outcome_json"]))
            events.append(
                {
                    "id": int(row["id"]),
                    "step_key": str(row["step_key"]),
                    "outcome": str(row["outcome"]),
                    "meaningful": bool(row["meaningful"]),
                    "is_correct": (
                        outcome_payload.get("is_correct")
                        if isinstance(outcome_payload, dict)
                        else None
                    ),
                    "created_at": str(row["created_at"]),
                }
            )
        current_step = int(session["current_step"])
        steps = plan["steps"]
        status = str(session["status"])
        meaningful_actions = sum(bool(event["meaningful"]) for event in events)
        daily_goal_target = sum(
            LocalLearningEngine.is_meaningful_step(step) for step in steps
        )
        return {
            "id": str(session["id"]),
            "local_date": str(session["local_date"]),
            "status": status,
            "current_step": current_step,
            "current_step_key": (
                str(steps[current_step]["key"])
                if status == "active" and current_step < len(steps)
                else None
            ),
            "plan": plan,
            "events": events,
            "daily_goal": {
                "target": daily_goal_target,
                "completed": min(daily_goal_target, meaningful_actions),
                "achieved": meaningful_actions >= daily_goal_target,
            },
            "summary": (
                LocalLearningEngine.session_summary(events)
                if status == "completed"
                else None
            ),
            "persisted": True,
            "created_at": str(session["created_at"]),
            "updated_at": str(session["updated_at"]),
            "completed_at": session["completed_at"],
        }

    @staticmethod
    def _record_curriculum_progress(
        connection: sqlite3.Connection,
        *,
        lesson_key: str,
        successful: bool,
        updated_at: str,
    ) -> dict[str, Any]:
        """Increment meaningful lesson evidence inside the session transaction."""
        current = connection.execute(
            "SELECT * FROM curriculum_progress WHERE lesson_key = ?",
            (lesson_key,),
        ).fetchone()
        meaningful_attempts = int(current["meaningful_attempts"]) + 1 if current else 1
        successful_attempts = (
            int(current["successful_attempts"]) + int(successful) if current else int(successful)
        )
        status = LocalLearningEngine.progress_status(
            meaningful_attempts,
            successful_attempts,
        )
        completed_at = (
            str(current["completed_at"])
            if current is not None and current["completed_at"] is not None
            else updated_at if status == "completed" else None
        )
        connection.execute(
            """
            INSERT INTO curriculum_progress(
                lesson_key, status, meaningful_attempts, successful_attempts,
                last_practiced_at, completed_at, updated_at
            ) VALUES(?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(lesson_key) DO UPDATE SET
                status = excluded.status,
                meaningful_attempts = excluded.meaningful_attempts,
                successful_attempts = excluded.successful_attempts,
                last_practiced_at = excluded.last_practiced_at,
                completed_at = excluded.completed_at,
                updated_at = excluded.updated_at
            """,
            (
                lesson_key,
                status,
                meaningful_attempts,
                successful_attempts,
                updated_at,
                completed_at,
                updated_at,
            ),
        )
        return {
            "lesson_key": lesson_key,
            "status": status,
            "meaningful_attempts": meaningful_attempts,
            "successful_attempts": successful_attempts,
            "last_practiced_at": updated_at,
            "completed_at": completed_at,
        }

    def _learning_core_read_model(
        self,
        connection: Any,
        *,
        now_dt: datetime | None = None,
    ) -> tuple[dict[str, Any], dict[str, Any] | None]:
        """Build the v2.6 read model without changing persisted learner state."""
        current_time = now_dt or utc_now()
        now = current_time.isoformat(timespec="seconds")
        profile_row = connection.execute("SELECT * FROM profiles WHERE id = 1").fetchone()
        if profile_row is None:
            raise KeyError("Local profile is not initialized")
        profile = dict(profile_row)
        raw_track = str(profile.get("curriculum_track", "modern_conversation"))
        track = raw_track if raw_track in CURRICULUM_TRACKS else "modern_conversation"
        raw_band = str(profile.get("cefr_band", profile.get("hebrew_level", "A0"))).upper()
        band = raw_band if raw_band in CEFR_BANDS else "A0"
        raw_mode = str(profile.get("learner_mode", "guided"))
        mode = raw_mode if raw_mode in LEARNER_MODES else "guided"

        persisted_state = connection.execute(
            """
            SELECT current_item_id, phase, state_version, updated_at
            FROM learning_core_state
            WHERE profile_id = 1
            """
        ).fetchone()
        item = None
        phase: LessonPhase = "encounter"
        next_due_at: str | None = None
        state_version = int(persisted_state["state_version"]) if persisted_state else 0
        state_updated_at = (
            str(persisted_state["updated_at"]) if persisted_state else "bootstrap"
        )
        if persisted_state is not None and persisted_state["current_item_id"] is not None:
            item_row = connection.execute(
                """
                SELECT i.*, r.interval_days, r.ease_factor, r.repetitions,
                       r.lapses, r.due_at, r.last_reviewed_at
                FROM learning_items i
                JOIN review_state r ON r.item_id = i.id
                WHERE i.id = ? AND i.archived_at IS NULL
                  AND (
                      NULLIF(TRIM(COALESCE(i.translation_en, '')), '') IS NOT NULL
                      OR NULLIF(TRIM(COALESCE(i.translation_es, '')), '') IS NOT NULL
                  )
                """,
                (int(persisted_state["current_item_id"]),),
            ).fetchone()
            if item_row is not None:
                item = dict(item_row)
                raw_phase = str(persisted_state["phase"])
                phase = raw_phase if raw_phase in LESSON_PHASES else "encounter"

        if item is None:
            candidate = connection.execute(
                """
                SELECT i.*, r.interval_days, r.ease_factor, r.repetitions,
                       r.lapses, r.due_at, r.last_reviewed_at
                FROM learning_items i
                JOIN review_state r ON r.item_id = i.id
                WHERE i.archived_at IS NULL
                  AND r.due_at <= ?
                  AND (
                      NULLIF(TRIM(COALESCE(i.translation_en, '')), '') IS NOT NULL
                      OR NULLIF(TRIM(COALESCE(i.translation_es, '')), '') IS NOT NULL
                  )
                ORDER BY r.due_at ASC, i.priority DESC, i.id ASC
                LIMIT 1
                """,
                (now,),
            ).fetchone()
            if candidate is None:
                candidate = connection.execute(
                    """
                    SELECT i.*, r.interval_days, r.ease_factor, r.repetitions,
                           r.lapses, r.due_at, r.last_reviewed_at
                    FROM learning_items i
                    JOIN review_state r ON r.item_id = i.id
                    WHERE i.archived_at IS NULL
                      AND r.repetitions = 0
                      AND (
                          NULLIF(TRIM(COALESCE(i.translation_en, '')), '') IS NOT NULL
                          OR NULLIF(TRIM(COALESCE(i.translation_es, '')), '') IS NOT NULL
                      )
                      AND NOT EXISTS (
                          SELECT 1 FROM learning_core_attempts a WHERE a.item_id = i.id
                      )
                    ORDER BY i.priority DESC, i.id ASC
                    LIMIT 1
                    """
                ).fetchone()
            item = dict(candidate) if candidate is not None else None
            phase = (
                "delayed_review"
                if item is not None and int(item.get("repetitions", 0)) > 0
                else "encounter"
            )
            if item is None:
                future_review = connection.execute(
                    """
                    SELECT MIN(r.due_at) AS due_at
                    FROM review_state r
                    JOIN learning_items i ON i.id = r.item_id
                    WHERE i.archived_at IS NULL
                      AND r.due_at > ?
                      AND (
                          NULLIF(TRIM(COALESCE(i.translation_en, '')), '') IS NOT NULL
                          OR NULLIF(TRIM(COALESCE(i.translation_es, '')), '') IS NOT NULL
                      )
                    """,
                    (now,),
                ).fetchone()
                if future_review is not None and future_review["due_at"] is not None:
                    next_due_at = str(future_review["due_at"])

        support_state: dict[str, Any] = (
            self._reading_support_record(connection, int(item["id"]))
            if item is not None
            else {
                "support_level": "full_niqqud",
                "success_streak": 0,
                "total_successes": 0,
                "total_failures": 0,
                "evidence_to_advance": READING_EVIDENCE_THRESHOLD,
            }
        )
        support = cast(ReadingSupport, support_state["support_level"])
        niqqud_available = bool(
            item is not None and str(item.get("hebrew_with_niqqud") or "").strip()
        )
        wait_until = next_due_at
        if item is not None and phase == "delayed_review":
            due_at = datetime.fromisoformat(str(item["due_at"]))
            if due_at > current_time:
                wait_until = due_at.isoformat(timespec="seconds")

        skill_rows = connection.execute(
            """
            WITH meaningful_evidence AS (
                SELECT modality AS skill_dimension, is_correct
                FROM attempts
                UNION ALL
                SELECT skill_dimension, is_correct
                FROM learning_core_attempts
                WHERE evidence_kind IN ('unassisted', 'correction_uptake')
            )
            SELECT skill_dimension, COUNT(*) AS evidence_count,
                   AVG(is_correct) AS accuracy
            FROM meaningful_evidence
            GROUP BY skill_dimension
            """
        ).fetchall()
        skill_map: dict[str, float] = {dimension: 0.0 for dimension in SKILL_DIMENSIONS}
        skill_evidence_counts: dict[str, int] = {
            dimension: 0 for dimension in SKILL_DIMENSIONS
        }
        for row in skill_rows:
            dimension = str(row["skill_dimension"])
            if dimension not in skill_map:
                continue
            skill_map[dimension] = round(float(row["accuracy"] or 0), 4)
            skill_evidence_counts[dimension] = int(row["evidence_count"])
        state = {
            "current_item_id": int(item["id"]) if item is not None else None,
            "phase": phase,
            "reading_support": support,
            "niqqud_available": niqqud_available,
            "reading_evidence": {
                "success_streak": int(support_state["success_streak"]),
                "total_successes": int(support_state["total_successes"]),
                "total_failures": int(support_state["total_failures"]),
                "evidence_to_advance": int(support_state["evidence_to_advance"]),
            },
            "wait_until": wait_until,
            "state_version": state_version,
            "updated_at": state_updated_at,
        }
        payload = {
            "contract_version": CONTRACT_VERSION,
            "profile": {
                "curriculum_track": track,
                "cefr_band": band,
                "learner_mode": mode,
            },
            "curriculum": {
                "tracks": list(CURRICULUM_TRACKS),
                "cefr_bands": list(CEFR_BANDS),
                "ux_modes": list(LEARNER_MODES),
                "lesson_phases": list(LESSON_PHASES),
                "skill_dimensions": list(SKILL_DIMENSIONS),
                "evidence_kinds": list(EVIDENCE_KINDS),
                "reading_support_ladder": list(READING_SUPPORT_LADDER),
                "evidence_source": "learner_self_report",
                "skill_map_metric": "meaningful_attempt_accuracy",
                "selection_policy": "shared_due_queue_pilot",
                "track_status": "preference_only",
                "cefr_status": "self_selected_planning_band",
            },
            "state": state,
            "skill_map": skill_map,
            "skill_evidence_counts": skill_evidence_counts,
            "retention_checkpoints": self._retention_checkpoints(connection),
        }
        return payload, item

    @staticmethod
    def _reading_support_record(connection: Any, item_id: int) -> dict[str, Any]:
        row = connection.execute(
            "SELECT * FROM reading_support_state WHERE concept_key = ?",
            (f"item:{item_id}",),
        ).fetchone()
        if row is None:
            return {
                "support_level": "full_niqqud",
                "success_streak": 0,
                "total_successes": 0,
                "total_failures": 0,
                "evidence_to_advance": READING_EVIDENCE_THRESHOLD,
            }
        payload = dict(row)
        level = cast(ReadingSupport, str(payload["support_level"]))
        payload["evidence_to_advance"] = reading_evidence_to_advance(
            level,
            int(payload["success_streak"]),
        )
        return payload

    @staticmethod
    def _learning_core_request_hash(payload: dict[str, Any]) -> str:
        """Hash a normalized attempt for idempotency comparison without storing answer text."""
        encoded = json.dumps(
            payload,
            ensure_ascii=False,
            sort_keys=True,
            separators=(",", ":"),
        ).encode("utf-8")
        return hashlib.sha256(encoded).hexdigest()

    @staticmethod
    def _retention_checkpoints(connection: Any) -> list[dict[str, Any]]:
        """Summarize delayed evidence without exposing text or inventing percentages."""
        rows = connection.execute(
            """
            SELECT delayed.is_correct,
                   (
                       julianday(delayed.created_at) - julianday((
                           SELECT MAX(learned.created_at)
                           FROM learning_core_attempts learned
                           WHERE learned.item_id = delayed.item_id
                             AND learned.phase = 'corrected_retry'
                             AND learned.is_correct = 1
                             AND learned.created_at < delayed.created_at
                       ))
                   ) * 24 AS elapsed_hours
            FROM learning_core_attempts delayed
            WHERE delayed.phase = 'delayed_review'
              AND delayed.evidence_kind = 'unassisted'
            """
        ).fetchall()
        windows = {
            "24h": (18, 54),
            "7d": (120, 240),
            "30d": (504, 1080),
        }
        buckets: dict[str, list[bool]] = {checkpoint: [] for checkpoint in windows}
        for row in rows:
            if row["elapsed_hours"] is None:
                continue
            elapsed_hours = float(row["elapsed_hours"])
            for checkpoint, (minimum, maximum) in windows.items():
                if minimum <= elapsed_hours <= maximum:
                    buckets[checkpoint].append(bool(row["is_correct"]))
                    break

        results: list[dict[str, Any]] = []
        for checkpoint in ("24h", "7d", "30d"):
            observations = buckets[checkpoint]
            attempts = len(observations)
            correct = sum(observations)
            enough = attempts >= 3
            results.append(
                {
                    "checkpoint": checkpoint,
                    "evidence_source": "learner_self_report",
                    "window_hours": {
                        "minimum": windows[checkpoint][0],
                        "maximum": windows[checkpoint][1],
                    },
                    "attempts": attempts,
                    "correct": correct,
                    "accuracy": round(correct / attempts, 4) if enough else None,
                    "status": "observed" if enough else "insufficient_evidence",
                }
            )
        return results

    @staticmethod
    def _learning_core_activity(
        state_payload: dict[str, Any],
        item: dict[str, Any] | None,
    ) -> dict[str, Any] | None:
        if item is None:
            return None
        state = state_payload["state"]
        phase = cast(LessonPhase, state["phase"])
        support = cast(ReadingSupport, state["reading_support"])
        mode = cast(LearnerMode, state_payload["profile"]["learner_mode"])
        wait_until = state["wait_until"]
        niqqud_available = bool(state["niqqud_available"])
        skill = skill_for_activity(phase, support)
        if phase in {"retrieval", "delayed_review"} and not niqqud_available:
            skill = "unpointed_reading"
        rationale = activity_rationale(
            phase,
            support,
            niqqud_available=niqqud_available,
        )
        activity_token = build_activity_token(
            item_id=int(item["id"]),
            phase=phase,
            state_version=int(state["state_version"]),
            state_updated_at=str(state["updated_at"]),
            due_at=str(item["due_at"]),
            item_updated_at=str(item["updated_at"]),
            support=support,
            niqqud_available=niqqud_available,
        )
        if wait_until:
            review_reason = (
                f"Delayed review is scheduled for {wait_until}; spacing is preserved until then."
            )
        elif phase == "delayed_review":
            review_reason = "The scheduler's delayed review is due now."
        elif phase in {"encounter", "retrieval", "focused_feedback", "corrected_retry"}:
            review_reason = (
                "A delayed review will be scheduled after a correct corrected-retry response."
            )
        else:
            review_reason = (
                "The existing review interval is retained while transfer and reflection are recorded."
            )
        return {
            "item": LearningRepository._learning_core_public_item(item),
            "phase": phase,
            "skill_dimension": skill,
            "reading_support": support,
            "niqqud_available": niqqud_available,
            "prompt_key": activity_prompt_key(phase, mode),
            "rationale": rationale,
            "next_review_reason": review_reason,
            "can_submit": wait_until is None,
            "wait_until": wait_until,
            "activity_token": activity_token,
        }

    @staticmethod
    def _learning_core_public_item(item: dict[str, Any]) -> dict[str, Any]:
        """Return only fields required by the learning UI, excluding private capture metadata."""
        fields = (
            "id",
            "hebrew_text",
            "hebrew_with_niqqud",
            "transliteration",
            "translation_en",
            "translation_es",
            "item_type",
            "root",
            "binyan",
            "grammatical_gender",
            "register_label",
            "context_label",
        )
        return {field: item.get(field) for field in fields}

    def _schedule_learning_core_review(
        self,
        connection: Any,
        *,
        item_id: int,
        is_correct: bool,
        confidence: int,
        hints_used: int,
        now_dt: datetime,
    ) -> dict[str, Any]:
        row = connection.execute(
            "SELECT * FROM review_state WHERE item_id = ?",
            (item_id,),
        ).fetchone()
        result = self._apply_review_policy(
            connection,
            item_id=item_id,
            row=row,
            is_correct=is_correct,
            confidence=confidence,
            hints_used=hints_used,
            now_dt=now_dt,
        )
        return self._schedule_payload(result)

    @staticmethod
    def _review_state_from_row(row: Any) -> ReviewState:
        """Read the SM-2-compatible state that both policies share."""
        return ReviewState(
            interval_days=float(row["interval_days"]),
            ease_factor=float(row["ease_factor"]),
            repetitions=int(row["repetitions"]),
            lapses=int(row["lapses"]),
            due_at=datetime.fromisoformat(str(row["due_at"])),
        )

    @staticmethod
    def _fsrs_memory_from_row(row: Any) -> FsrsMemory | None:
        """Return stored FSRS memory only when FSRS made the item's last decision.

        After SM-2 reviews an item its FSRS columns are kept but no longer current, so
        FSRS seeds again from the SM-2 columns instead of trusting stale memory.
        """
        if row["scheduler"] != "fsrs" or row["fsrs_stability"] is None:
            return None
        if row["fsrs_difficulty"] is None or row["fsrs_state"] is None:
            return None
        step = row["fsrs_step"]
        return FsrsMemory(
            stability=float(row["fsrs_stability"]),
            difficulty=float(row["fsrs_difficulty"]),
            state=int(row["fsrs_state"]),
            step=None if step is None else int(step),
        )

    def _apply_review_policy(
        self,
        connection: Any,
        *,
        item_id: int,
        row: Any | None,
        is_correct: bool,
        confidence: int,
        hints_used: int,
        now_dt: datetime,
    ) -> PolicyDecision:
        """Schedule one answer with the configured policy and persist the result.

        The SM-2 columns are always written, so either policy can pick up where the
        other stopped. SM-2 writes leave the FSRS columns untouched (nothing is
        deleted) and mark the row as `sm2`, which tells FSRS to reseed next time.

        Args:
            connection: Active SQLite connection inside a transaction.
            item_id: Learning item being reviewed.
            row: Current `review_state` row, or None when the item has none yet.
            is_correct: Whether the answer was correct.
            confidence: Learner confidence from 1 to 5.
            hints_used: Number of hints used.
            now_dt: Review timestamp.

        Returns:
            The decision, the policy that made it, and FSRS memory when applicable.
        """
        if row is None:
            previous = ReviewState.new(now_dt)
            memory = None
            last_reviewed_at = None
        else:
            previous = self._review_state_from_row(row)
            memory = self._fsrs_memory_from_row(row)
            last_raw = row["last_reviewed_at"]
            last_reviewed_at = datetime.fromisoformat(str(last_raw)) if last_raw else None
        result = schedule_with_policy(
            self.review_scheduler,
            previous,
            is_correct,
            confidence,
            hints_used,
            now=now_dt,
            memory=memory,
            last_reviewed_at=last_reviewed_at,
        )
        state = result.decision.state
        values: dict[str, Any] = {
            "item_id": item_id,
            "interval_days": state.interval_days,
            "ease_factor": state.ease_factor,
            "repetitions": state.repetitions,
            "lapses": state.lapses,
            "due_at": state.due_at.isoformat(timespec="seconds"),
            "last_reviewed_at": now_dt.isoformat(timespec="seconds"),
            "scheduler": result.policy,
        }
        if result.memory is not None:
            values.update(
                {
                    "fsrs_stability": result.memory.stability,
                    "fsrs_difficulty": result.memory.difficulty,
                    "fsrs_state": result.memory.state,
                    "fsrs_step": result.memory.step,
                }
            )
        columns = tuple(values)
        updates = ", ".join(f"{column} = excluded.{column}" for column in columns[1:])
        connection.execute(
            f"""
            INSERT INTO review_state({", ".join(columns)})
            VALUES({", ".join("?" for _ in columns)})
            ON CONFLICT(item_id) DO UPDATE SET {updates}
            """,
            tuple(values.values()),
        )
        return result

    @staticmethod
    def _schedule_payload(result: PolicyDecision) -> dict[str, Any]:
        """Serialize one scheduling decision for the API."""
        decision = result.decision
        payload: dict[str, Any] = {
            **asdict(decision.state),
            "due_at": decision.state.due_at.isoformat(timespec="seconds"),
            "quality": decision.quality,
            "reason": decision.reason,
            "scheduler": result.policy,
        }
        if result.memory is not None:
            payload["fsrs_stability"] = result.memory.stability
            payload["fsrs_difficulty"] = result.memory.difficulty
        return payload

    def _unlock_achievements(self, connection: Any, unlocked_at: str) -> list[Any]:
        """Persist newly satisfied achievements inside an active transaction.

        Args:
            connection: Active SQLite connection.
            unlocked_at: ISO timestamp shared by the triggering action.

        Returns:
            Newly unlocked achievement definitions.

        Example:
            Used after captures and reviews so rewards arrive immediately.
        """
        metrics = self._metrics(connection)
        self._award_streak_day(connection, int(metrics["streak_days"]), unlocked_at)
        self._award_daily_tasks(connection, unlocked_at)
        existing = {
            row["achievement_key"]
            for row in connection.execute(
                "SELECT achievement_key FROM unlocked_achievements"
            ).fetchall()
        }
        newly_unlocked = evaluate_achievement_keys(metrics, existing)
        for achievement in newly_unlocked:
            connection.execute(
                """
                INSERT INTO unlocked_achievements(achievement_key, unlocked_at, xp_reward)
                VALUES(?, ?, ?)
                """,
                (achievement.key, unlocked_at, achievement.xp_reward),
            )
            connection.execute(
                """
                INSERT INTO xp_ledger(action, amount, source_type, source_id, metadata_json, created_at)
                VALUES('achievement', ?, 'achievement', ?, ?, ?)
                """,
                (
                    achievement.xp_reward,
                    achievement.key,
                    json.dumps({"title_en": achievement.title_en}),
                    unlocked_at,
                ),
            )
        return newly_unlocked

    def _award_streak_day(self, connection: Any, streak_days: int, now: str) -> None:
        """Pay the streak bonus once a day, and only on a day that already has practice.

        Args:
            connection: Active SQLite connection.
            streak_days: Current streak.
            now: ISO timestamp shared by the triggering action.

        Returns:
            None.

        Example:
            Called by `_unlock_achievements` after every activity.
        """
        today = now[:10]
        amount = streak_bonus(streak_days)
        if not amount or connection.execute(
            """
            SELECT EXISTS(SELECT 1 FROM xp_ledger WHERE source_type = 'streak' AND source_id = ?)
                OR NOT EXISTS(
                    SELECT 1 FROM user_events
                    WHERE event_type = 'review_submitted' AND substr(created_at, 1, 10) = ?
                )
            """,
            (today, today),
        ).fetchone()[0]:
            return
        connection.execute(
            """
            INSERT INTO xp_ledger(action, amount, source_type, source_id, metadata_json, created_at)
            VALUES('streak_day', ?, 'streak', ?, ?, ?)
            """,
            (amount, today, json.dumps({"streak_days": streak_days}), now),
        )

    @staticmethod
    def _daily_tasks(connection: Any, day: date) -> list[dict[str, int | str]]:
        """Measure the three goals of one day from the answers stored that day.

        Args:
            connection: Active SQLite connection.
            day: UTC day, the same one the streak uses.

        Returns:
            The goals with their targets and progress.

        Example:
            Used by `gamification_status` and `_award_daily_tasks`.
        """
        counts = connection.execute(
            """
            SELECT COUNT(*) AS answers,
                   COUNT(DISTINCT CASE WHEN is_correct = 1 THEN item_id END) AS words,
                   COALESCE(SUM(modality = 'speaking'), 0) AS speaking,
                   COALESCE(SUM(modality = 'production'), 0) AS production
            FROM attempts WHERE substr(created_at, 1, 10) = ?
            """,
            (day.isoformat(),),
        ).fetchone()
        # Listening and speaking steps of the daily practice are exercises too, but leave no attempt.
        steps = connection.execute(
            """
            SELECT COUNT(*) AS answers,
                   COALESCE(SUM(step_key LIKE 'speaking:%' AND outcome = 'completed'), 0) AS speaking
            FROM practice_step_events
            WHERE substr(created_at, 1, 10) = ? AND outcome != 'unsupported'
              AND (step_key LIKE 'listening:%' OR step_key LIKE 'speaking:%')
            """,
            (day.isoformat(),),
        ).fetchone()
        done = dict(counts)
        done["answers"] += steps["answers"]
        done["speaking"] += steps["speaking"]
        profile = connection.execute("SELECT daily_minutes FROM profiles WHERE id = 1").fetchone()
        return daily_tasks(day, int(profile["daily_minutes"]) if profile else 10, done)

    @staticmethod
    def _daily_chest(connection: Any, day: date) -> dict[str, Any]:
        """Describe the chest of one day.

        Args:
            connection: Active SQLite connection.
            day: UTC day, the same one the goals use.

        Returns:
            Whether it is open, the XP inside, its place on the way to the big chest, and how many places there are.

        Example:
            Used by `gamification_status` and `_award_daily_tasks`.
        """
        row = connection.execute(
            """
            SELECT COUNT(*) AS opened, COALESCE(SUM(source_id = ?), 0) AS today
            FROM xp_ledger WHERE source_type = 'daily_tasks'
            """,
            (day.isoformat(),),
        ).fetchone()
        is_open = bool(row["today"])
        number = int(row["opened"]) + (0 if is_open else 1)
        return {
            "bonus": chest_bonus(number),
            "opened": is_open,
            "chest": (number - 1) % CHESTS_TO_BIG_ONE + 1,
            "chests": CHESTS_TO_BIG_ONE,
        }

    def _award_daily_tasks(self, connection: Any, now: str) -> None:
        """Pay the bonus once, when the last of the day's three goals is reached.

        Args:
            connection: Active SQLite connection.
            now: ISO timestamp shared by the triggering action.

        Returns:
            None.

        Example:
            Called by `_unlock_achievements` after every activity.
        """
        today = now[:10]
        chest = self._daily_chest(connection, date.fromisoformat(today))
        tasks = self._daily_tasks(connection, date.fromisoformat(today))
        if chest["opened"] or any(int(task["done"]) < int(task["target"]) for task in tasks):
            return
        connection.execute(
            """
            INSERT INTO xp_ledger(action, amount, source_type, source_id, metadata_json, created_at)
            VALUES('daily_tasks', ?, 'daily_tasks', ?, '{}', ?)
            """,
            (chest["bonus"], today, now),
        )

    def _award_xp(
        self,
        connection: Any,
        action: XPAction,
        source_type: str,
        source_id: str,
        multiplier: float = 1.0,
    ) -> int:
        """Append an XP ledger row inside an existing transaction.

        Args:
            connection: Active SQLite connection.
            action: XP action.
            source_type: Source entity type.
            source_id: Source entity ID.
            multiplier: Situational multiplier.

        Returns:
            Awarded XP.

        Example:
            This helper is exercised through `create_item` and `submit_review`.
        """
        today = utc_now().date().isoformat()
        earned = connection.execute(
            """
            SELECT COALESCE(SUM(amount), 0)
            FROM xp_ledger
            WHERE action = ? AND substr(created_at, 1, 10) = ?
            """,
            (action.value, today),
        ).fetchone()[0]
        amount = xp_for_action(action, int(earned), multiplier)
        connection.execute(
            """
            INSERT INTO xp_ledger(action, amount, source_type, source_id, metadata_json, created_at)
            VALUES(?, ?, ?, ?, ?, ?)
            """,
            (
                action.value,
                amount,
                source_type,
                source_id,
                json.dumps({"multiplier": multiplier}),
                iso_now(),
            ),
        )
        return amount

    @staticmethod
    def _total_xp(connection: Any) -> int:
        """Return total XP from an active connection.

        Args:
            connection: SQLite connection.

        Returns:
            Lifetime XP.

        Example:
            Used internally by dashboard and review transactions.
        """
        return int(
            connection.execute("SELECT COALESCE(SUM(amount), 0) FROM xp_ledger").fetchone()[0]
        )

    @staticmethod
    def _word_steps(connection: Any) -> int:
        """Add up the levels of every word from an active connection.

        Example:
            Used by `gamification_status` and by the avatar check.
        """
        rows = connection.execute(
            """
            SELECT SUM(amount) AS earned FROM xp_ledger
            WHERE source_type IN ('attempt', 'learning_item') GROUP BY source_id
            """
        ).fetchall()
        return sum(word_level(int(row["earned"])) for row in rows)

    def _metrics(self, connection: Any) -> dict[str, int]:
        """Build achievement metrics inside an active transaction.

        Args:
            connection: SQLite connection.

        Returns:
            Metric mapping.

        Example:
            Used internally after review submission.
        """
        return {
            "captured_items": int(
                connection.execute("SELECT COUNT(*) FROM learning_items").fetchone()[0]
            ),
            "speaking_attempts": int(
                connection.execute(
                    "SELECT COUNT(*) FROM attempts WHERE modality = 'speaking'"
                ).fetchone()[0]
            ),
            "dictionary_items_saved": int(
                connection.execute(
                    """
                    SELECT COUNT(DISTINCT source_label)
                    FROM learning_items
                    WHERE archived_at IS NULL AND source_label LIKE 'dictionary:%'
                    """
                ).fetchone()[0]
            ),
            "real_life_successes": int(
                connection.execute("SELECT COUNT(*) FROM missions WHERE success = 1").fetchone()[0]
            ),
            "locales_used": int(
                connection.execute(
                    "SELECT COUNT(DISTINCT json_extract(payload_json, '$.locale')) FROM user_events WHERE event_type = 'locale_used'"
                ).fetchone()[0]
            ),
            "alphabet_practiced_units": int(
                connection.execute(
                    """
                    SELECT COUNT(*)
                    FROM alphabet_progress
                    WHERE stage IN ('practiced', 'mastered')
                    """
                ).fetchone()[0]
            ),
            "alphabet_base_letters_practiced": int(
                connection.execute(
                    """
                    SELECT COUNT(*)
                    FROM alphabet_progress
                    WHERE stage IN ('practiced', 'mastered')
                      AND letter_key NOT LIKE 'final_%'
                    """
                ).fetchone()[0]
            ),
            "alphabet_final_forms_practiced": int(
                connection.execute(
                    """
                    SELECT COUNT(*)
                    FROM alphabet_progress
                    WHERE stage IN ('practiced', 'mastered')
                      AND letter_key LIKE 'final_%'
                    """
                ).fetchone()[0]
            ),
            "streak_days": self._calculate_streak(connection),
        }

    def _calculate_streak(self, existing_connection: Any | None = None) -> int:
        """Calculate meaningful-practice streak with a weekly rest-day grace.

        Args:
            existing_connection: Optional active connection.

        Returns:
            Current streak days.

        Example:
            >>> db = Database(Path(":memory:")); db.initialize(); repo = LearningRepository(db)
            >>> repo._calculate_streak()
            0
        """
        connection = existing_connection or self.database.connect()
        should_close = existing_connection is None and str(self.database.path) != ":memory:"
        try:
            profile = connection.execute(
                "SELECT weekly_rest_day FROM profiles WHERE id = 1"
            ).fetchone()
            rest_day = int(profile["weekly_rest_day"]) if profile else 5
            rows = connection.execute(
                """
                SELECT day
                FROM (
                    SELECT DISTINCT substr(created_at, 1, 10) AS day
                    FROM user_events
                    WHERE event_type IN ('review_submitted', 'mission_completed')
                    UNION
                    SELECT DISTINCT substr(created_at, 1, 10) AS day
                    FROM learning_core_attempts
                    WHERE evidence_kind IN ('unassisted', 'correction_uptake')
                    UNION
                    SELECT DISTINCT substr(created_at, 1, 10) AS day
                    FROM alphabet_attempts
                    WHERE is_correct = 1
                )
                ORDER BY day DESC
                """
            ).fetchall()
            active_days = {datetime.fromisoformat(row["day"]).date() for row in rows}
            streak = 0
            cursor = utc_now().date()
            # Today is still open: a learner who practiced yesterday keeps the streak until the day ends.
            if cursor not in active_days:
                cursor -= timedelta(days=1)
            for _ in range(400):
                if cursor in active_days:
                    streak += 1
                elif cursor.weekday() != rest_day:
                    break
                cursor -= timedelta(days=1)
            return streak
        finally:
            if should_close:
                connection.close()
