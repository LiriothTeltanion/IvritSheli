"""Tenant-scoped PostgreSQL repository adapter for the mature SQLite learning engine.

Each request hydrates an isolated in-memory SQLite database from the authenticated user's
PostgreSQL JSONB state. Mutations are serialized beneath a PostgreSQL row lock, executed by the
same well-tested domain repository used in local mode, and written back atomically. This keeps
offline behavior stable while making PostgreSQL the durable cloud system of record.
"""

from __future__ import annotations

import threading
from collections.abc import Callable, Mapping, Sequence
from pathlib import Path
from typing import Any, TypeVar, cast

from ivrit_sheli.cloud_store import LearnerStateStore
from ivrit_sheli.database import Database
from ivrit_sheli.repository import LearningRepository
from ivrit_sheli.scheduler import ReviewPolicy
from ivrit_sheli.seed import STARTER_ITEMS

STATE_FORMAT = "ivrit-sheli-postgres-state-v2"
STATE_TABLES = (
    "profiles",
    "goals",
    "learning_items",
    "review_state",
    "attempts",
    "skill_mastery",
    "learning_core_state",
    "reading_support_state",
    "learning_core_attempts",
    "learning_core_idempotency",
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
    "ai_interactions",
    "audio_attempts",
    "connector_states",
    "bug_reports",
)
Result = TypeVar("Result")


class CloudLearningRepository:
    """Expose the local domain repository against one authenticated tenant document."""

    # The demo learner is the same read-only state for everyone, so its loaded database can be
    # kept between requests. A real learner's is only ever kept inside their own request.
    _demo_original: tuple[dict[str, Any], Database] | None = None
    _demo_lock = threading.Lock()

    def __init__(
        self,
        store: LearnerStateStore,
        user_id: str,
        display_name: str,
        *,
        seed_demo: bool = False,
        review_scheduler: ReviewPolicy = "sm2",
    ) -> None:
        self.store = store
        self.review_scheduler: ReviewPolicy = review_scheduler
        self.user_id = user_id
        self.display_name = display_name
        self.seed_demo = seed_demo
        self._cached_state: dict[str, Any] | None = None
        self._one_snapshot = False
        self._original: tuple[dict[str, Any], Database] | None = None
        self._ensure_initialized()

    def _ensure_initialized(self) -> None:
        state = self.store.read_state(self.user_id)
        if state:
            self._cached_state = state
            return

        def initialize(current: dict[str, Any]) -> tuple[dict[str, Any], None]:
            if current:
                return current, None
            database, repository = self._hydrate({})
            try:
                repository.ensure_default_profile(self.display_name)
                if self.seed_demo:
                    for payload in STARTER_ITEMS[:6]:
                        repository.create_item(dict(payload))
                return self._snapshot(database), None
            finally:
                database.close()

        self.store.mutate_state(self.user_id, initialize)
        self._cached_state = self.store.read_state(self.user_id)

    def _hydrate(self, state: dict[str, Any]) -> tuple[Database, LearningRepository]:
        database = Database.blank_in_memory()
        tables = state.get("tables") if state.get("format") == STATE_FORMAT else None
        if isinstance(tables, dict):
            connection = database.connect()
            connection.execute("PRAGMA defer_foreign_keys = ON")
            for table in STATE_TABLES:
                allowed_columns = {
                    str(row["name"])
                    for row in connection.execute(f"PRAGMA table_info({table})").fetchall()
                }
                rows = tables.get(table, [])
                if not isinstance(rows, list):
                    continue
                for row in rows:
                    if not isinstance(row, dict) or not row:
                        continue
                    hydrated_row = dict(row)
                    if table == "profiles" and "onboarding_completed" not in hydrated_row:
                        # A 2.2 cloud snapshot belongs to a returning learner. Keep every
                        # stored preference (especially level) and skip only the new-tour gates.
                        hydrated_row.update(
                            {
                                "onboarding_step": 4,
                                "onboarding_completed": 1,
                                "first_steps_step": 5,
                                "first_steps_completed": 1,
                            }
                        )
                    if table == "profiles" and "learner_mode" not in hydrated_row:
                        hydrated_row["learner_mode"] = (
                            "guided" if bool(hydrated_row.get("guided_mode", 1)) else "explorer"
                        )
                    if table == "profiles" and "curriculum_track" not in hydrated_row:
                        hydrated_row["curriculum_track"] = "modern_conversation"
                    if table == "profiles" and "cefr_band" not in hydrated_row:
                        legacy_band = str(hydrated_row.get("hebrew_level", "A0")).upper()
                        hydrated_row["cefr_band"] = (
                            legacy_band
                            if legacy_band in {"A0", "A1", "A2", "B1", "B2", "C1", "C2"}
                            else "A0"
                        )
                    if table == "profiles" and "text_scale" not in hydrated_row:
                        hydrated_row["text_scale"] = 1.0
                    if table == "profiles" and "focus_status" not in hydrated_row:
                        hydrated_row["focus_status"] = "available"
                    if table == "profiles" and "avatar_preset_id" not in hydrated_row:
                        hydrated_row["avatar_preset_id"] = ""
                    if table == "profiles" and "theme" not in hydrated_row:
                        hydrated_row["theme"] = ""
                    columns = tuple(
                        column for column in hydrated_row if column in allowed_columns
                    )
                    if not columns:
                        continue
                    placeholders = ", ".join("?" for _ in columns)
                    column_sql = ", ".join(columns)
                    connection.execute(
                        f"INSERT INTO {table}({column_sql}) VALUES({placeholders})",
                        tuple(hydrated_row[column] for column in columns),
                    )
            connection.commit()
        return database, LearningRepository(database, self.review_scheduler)

    @staticmethod
    def _snapshot(database: Database) -> dict[str, Any]:
        connection = database.connect()
        return {
            "format": STATE_FORMAT,
            "tables": {
                table: [
                    dict(row) for row in connection.execute(f"SELECT * FROM {table}").fetchall()
                ]
                for table in STATE_TABLES
            },
        }

    def _read(self, method: str, *args: Any, **kwargs: Any) -> Any:
        state = self._cached_state or self.store.read_state(self.user_id)
        # Reused once by default. A page that reads several times keeps one snapshot instead.
        self._cached_state = state if self._one_snapshot else None
        database, repository = self._loaded_copy(state)
        try:
            target = getattr(repository, method)
            return target(*args, **kwargs)
        finally:
            database.close()

    def _loaded_copy(self, state: dict[str, Any]) -> tuple[Database, LearningRepository]:
        """Load a state once and copy it for each read that repeats it.

        Every read still gets a database of its own. The original is matched by identity, so
        a new state is always loaded again.
        """
        if self.seed_demo:
            with CloudLearningRepository._demo_lock:
                kept = CloudLearningRepository._demo_original
                if kept is None or kept[0] is not state:
                    kept = (state, self._hydrate(state)[0])
                    CloudLearningRepository._demo_original = kept
                database = kept[1].copy_in_memory()
        elif self._one_snapshot:
            if self._original is None or self._original[0] is not state:
                self._original = (state, self._hydrate(state)[0])
            database = self._original[1].copy_in_memory()
        else:
            return self._hydrate(state)
        return database, LearningRepository(database, self.review_scheduler)

    def reuse_snapshot(self) -> None:
        """Answer every read of this request from one PostgreSQL round trip until a write."""
        self._one_snapshot = True

    def _write(self, method: str, *args: Any, **kwargs: Any) -> Any:
        def operation(state: dict[str, Any]) -> tuple[dict[str, Any], Any]:
            database, repository = self._hydrate(state)
            try:
                target: Callable[..., Any] = getattr(repository, method)
                result = target(*args, **kwargs)
                return self._snapshot(database), result
            finally:
                database.close()

        # The construction-time snapshot is stale the instant anything is
        # written. Without this, the first read after a write inside the same
        # request serves the learner their pre-write state.
        self._cached_state = None
        return self.store.mutate_state(self.user_id, operation)

    def run_with_database(
        self,
        operation: Callable[[Database], Result],
        *,
        write: bool,
    ) -> Result:
        """Run a database-bound AI/audio/connector service inside this tenant state."""
        if not write:
            database, _ = self._hydrate(self.store.read_state(self.user_id))
            try:
                return operation(database)
            finally:
                database.close()

        def mutate(state: dict[str, Any]) -> tuple[dict[str, Any], Result]:
            database, _ = self._hydrate(state)
            try:
                result = operation(database)
                return self._snapshot(database), result
            finally:
                database.close()

        self._cached_state = None
        return self.store.mutate_state(self.user_id, mutate)

    def ensure_default_profile(self, display_name: str = "Learner") -> None:
        self._write("ensure_default_profile", display_name)

    def create_item(self, payload: dict[str, Any]) -> dict[str, Any]:
        return cast(dict[str, Any], self._write("create_item", payload))

    def set_item_removed(self, item_id: int, removed: bool) -> dict[str, Any]:
        return cast(dict[str, Any], self._write("set_item_removed", item_id, removed))

    def get_or_create_dictionary_item(
        self,
        entry_id: int,
        payload: dict[str, Any],
    ) -> dict[str, Any]:
        """Atomically link one exact dictionary entry inside one tenant mutation."""
        return cast(
            dict[str, Any],
            self._write("get_or_create_dictionary_item", entry_id, payload),
        )

    def create_items(self, payloads: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """Create one bounded batch beneath a single hydrate/lock/snapshot cycle."""

        def operation(state: dict[str, Any]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
            database, repository = self._hydrate(state)
            try:
                created = [repository.create_item(payload) for payload in payloads]
                return self._snapshot(database), created
            finally:
                database.close()

        self._cached_state = None
        return self.store.mutate_state(self.user_id, operation)

    def get_item(self, item_id: int) -> dict[str, Any]:
        return cast(dict[str, Any], self._read("get_item", item_id))

    def list_items(self, limit: int = 100, query: str = "") -> list[dict[str, Any]]:
        return cast(list[dict[str, Any]], self._read("list_items", limit, query))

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
        """Read the authenticated tenant's searchable learning registry."""
        return cast(
            dict[str, Any],
            self._read(
                "registry_items",
                limit=limit,
                offset=offset,
                query=query,
                status=status,
                due=due,
                sort=sort,
            ),
        )

    def learning_states_for_sources(
        self,
        source_labels: list[str],
    ) -> dict[str, dict[str, Any]]:
        """Read exact dictionary-entry links from only this tenant's hydrated state."""
        return cast(
            dict[str, dict[str, Any]],
            self._read("learning_states_for_sources", source_labels),
        )

    def next_reviews(self, limit: int = 10) -> list[dict[str, Any]]:
        return cast(list[dict[str, Any]], self._read("next_reviews", limit))

    def submit_review(self, item_id: int, payload: dict[str, Any]) -> dict[str, Any]:
        return cast(dict[str, Any], self._write("submit_review", item_id, payload))

    def learning_core_state(self) -> dict[str, Any]:
        return cast(dict[str, Any], self._read("learning_core_state"))

    def next_learning_core_activity(self) -> dict[str, Any]:
        return cast(dict[str, Any], self._read("next_learning_core_activity"))

    def submit_learning_core_attempt(self, payload: dict[str, Any]) -> dict[str, Any]:
        return cast(dict[str, Any], self._write("submit_learning_core_attempt", payload))

    def curriculum_path(self) -> dict[str, Any]:
        return cast(dict[str, Any], self._read("curriculum_path"))

    def alphabet_catalog(self, letter_key: str | None = None) -> dict[str, Any]:
        """Return tenant alphabet progress or a truthful read-only demo preview."""
        return cast(
            dict[str, Any],
            self._read(
                "alphabet_catalog",
                letter_key,
                can_save=not self.seed_demo,
            ),
        )

    def submit_alphabet_attempt(
        self,
        letter_key: str,
        payload: dict[str, Any],
    ) -> dict[str, Any]:
        if self.seed_demo:
            raise ValueError(
                "The shared demonstration is read-only; sign in to save alphabet progress"
            )
        return cast(
            dict[str, Any],
            self._write("submit_alphabet_attempt", letter_key, payload),
        )

    def practice_today(
        self,
        persist: bool = True,
        catalog: Sequence[Mapping[str, Any]] = (),
    ) -> dict[str, Any]:
        if self.seed_demo:
            return cast(dict[str, Any], self._read("practice_today", False, catalog))
        return cast(dict[str, Any], self._write("practice_today", persist, catalog))

    def submit_practice_step(
        self,
        session_id: str,
        step_key: str,
        payload: dict[str, Any],
    ) -> dict[str, Any]:
        return cast(
            dict[str, Any],
            self._write("submit_practice_step", session_id, step_key, payload),
        )

    def recommendations(self, limit: int = 8) -> list[dict[str, Any]]:
        return cast(list[dict[str, Any]], self._read("recommendations", limit))

    def dashboard(self) -> dict[str, Any]:
        return cast(dict[str, Any], self._read("dashboard"))

    def export_json(self, destination: Path) -> Path:
        return cast(Path, self._read("export_json", destination))

    def import_json(self, source: Path) -> dict[str, Any]:
        """Atomically restore a portable learner export inside this tenant."""
        return cast(dict[str, Any], self._write("import_json", source))

    def create_bug_report(self, payload: dict[str, Any]) -> dict[str, Any]:
        return cast(dict[str, Any], self._write("create_bug_report", payload))

    def get_profile(self) -> dict[str, Any]:
        return cast(dict[str, Any], self._read("get_profile"))

    def update_profile(self, payload: dict[str, Any]) -> dict[str, Any]:
        return cast(dict[str, Any], self._write("update_profile", payload))

    def notification_preferences(self) -> dict[str, Any]:
        if self.seed_demo:
            return cast(dict[str, Any], self._read("notification_preferences"))
        return cast(dict[str, Any], self._write("notification_preferences"))

    def update_notification_preferences(self, payload: dict[str, Any]) -> dict[str, Any]:
        return cast(
            dict[str, Any],
            self._write("update_notification_preferences", payload),
        )

    def personalization_profile(self) -> dict[str, Any]:
        if self.seed_demo:
            return cast(dict[str, Any], self._read("personalization_profile"))
        return cast(dict[str, Any], self._write("personalization_profile"))

    def coach_learner_context(self) -> dict[str, Any]:
        # A page that only looks does not need to store the refreshed model: that would lock and rewrite the document.
        if self.seed_demo or self._one_snapshot:
            return cast(dict[str, Any], self._read("coach_learner_context"))
        return cast(dict[str, Any], self._write("coach_learner_context"))

    def coach_speaking_target(
        self,
        target_text: str,
        *,
        source_label: str | None = None,
    ) -> dict[str, Any]:
        """Resolve an exact speaking target inside the authenticated tenant."""
        return cast(
            dict[str, Any],
            self._read(
                "coach_speaking_target",
                target_text,
                source_label=source_label,
            ),
        )

    def record_learning_feedback(self, payload: dict[str, Any]) -> dict[str, Any]:
        return cast(
            dict[str, Any],
            self._write("record_learning_feedback", payload),
        )

    def reset_personalization(self) -> dict[str, Any]:
        return cast(dict[str, Any], self._write("reset_personalization"))

    def progress(self) -> dict[str, Any]:
        return cast(dict[str, Any], self._read("progress"))

    def gamification_status(self) -> dict[str, Any]:
        return cast(dict[str, Any], self._read("gamification_status"))

    def log_event(
        self,
        event_type: str,
        entity_type: str | None = None,
        entity_id: str | None = None,
        payload: dict[str, Any] | None = None,
        xp_action: Any | None = None,
    ) -> None:
        self._write(
            "log_event",
            event_type,
            entity_type,
            entity_id,
            payload,
            xp_action,
        )

    def create_mission(self, payload: dict[str, Any]) -> dict[str, Any]:
        return cast(dict[str, Any], self._write("create_mission", payload))

    def get_mission(self, mission_id: int) -> dict[str, Any]:
        return cast(dict[str, Any], self._read("get_mission", mission_id))

    def complete_mission(self, mission_id: int, payload: dict[str, Any]) -> dict[str, Any]:
        return cast(dict[str, Any], self._write("complete_mission", mission_id, payload))
