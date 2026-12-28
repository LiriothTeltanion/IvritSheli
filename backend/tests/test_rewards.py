"""Profile rewards, word progress by topic, and the sample learner of the public demo."""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import pytest

from ivrit_sheli.cloud_repository import CloudLearningRepository
from ivrit_sheli.database import Database
from ivrit_sheli.demo_journey import DemoJourneyStore
from ivrit_sheli.dictionary import DictionaryStore
from ivrit_sheli.gamification import chest_bonus, daily_tasks, xp_threshold_for_level
from ivrit_sheli.practice_catalog import reviewed_concept, word_progress
from ivrit_sheli.repository import LearningRepository
from ivrit_sheli.rewards import (
    FRAME_COUNT,
    PHRASE_COUNT,
    SCENE_COUNT,
    TROPHY_STEPS,
    avatar_steps,
    avatar_threshold,
    extra_level,
    reward_shelf,
    reward_threshold,
)


@pytest.fixture(scope="module")
def dictionary() -> DictionaryStore:
    store = DictionaryStore(Path(":memory:"))
    store.initialize()
    store.seed_demo()
    return store


@pytest.fixture()
def repository() -> LearningRepository:
    database = Database(Path(":memory:"))
    database.initialize()
    repo = LearningRepository(database)
    repo.ensure_default_profile()
    return repo


def test_the_shelf_holds_ninety_frames_and_forty_phrases_that_never_get_cheaper() -> None:
    shelf = reward_shelf(0)

    assert (len(shelf["frames"]), len(shelf["phrases"])) == (FRAME_COUNT, PHRASE_COUNT) == (90, 40)
    for name, rewards in shelf.items():
        prices = [reward["required_xp"] for reward in rewards]
        assert prices == sorted(prices)  # type: ignore[type-var]
        # The first collections have something for the first day. What came later is all earned.
        earned = {"backdrops", "places", "garlands", "hats", "glasses", "earrings"}
        assert (prices[0] == 0) is (name not in earned)


def test_a_reward_opens_exactly_at_its_price() -> None:
    price = reward_threshold("frame-20")

    def is_open(total_xp: int) -> object:
        return reward_shelf(total_xp)["frames"][19]["unlocked"]

    assert price > 0
    assert is_open(price - 1) is False
    assert is_open(price) is True


@pytest.mark.parametrize("reward_id", ["frame-00", "frame-91", "phrase-41", "scene-23", "sticker-36", "aura-25", "backdrop-13", "emblem-31", "name-25", "medal-25", "party-23", "hat-13", "garland-13", "trophy-01", "frame-1"])
def test_an_unknown_reward_has_no_price(reward_id: str) -> None:
    with pytest.raises(ValueError):
        reward_threshold(reward_id)


def test_a_scene_arrives_every_five_levels_up_to_the_last_one() -> None:
    scenes = reward_shelf(xp_threshold_for_level(22))["scenes"]

    assert len(scenes) == SCENE_COUNT == 22
    assert sum(bool(scene["unlocked"]) for scene in scenes) == 2 + 4
    assert reward_threshold("scene-03") == xp_threshold_for_level(5)
    assert reward_threshold("scene-22") == xp_threshold_for_level(100)


def test_a_scene_is_kept_only_when_its_level_was_reached(repository: LearningRepository) -> None:
    assert repository.update_profile({"profile_scene_id": "scene-02"})["profile_scene_id"] == "scene-02"
    with pytest.raises(ValueError):
        repository.update_profile({"profile_scene_id": "scene-03"})
    with pytest.raises(ValueError):
        repository.update_profile({"profile_scene_id": "frame-01"})
    assert repository.get_profile()["profile_scene_id"] == "scene-02"


def test_the_shelf_offers_over_four_hundred_rewards_and_the_last_arrives_near_the_top() -> None:
    shelf = reward_shelf(xp_threshold_for_level(100), 2400)

    assert sum(len(rewards) for rewards in shelf.values()) == 407
    assert all(reward["unlocked"] for rewards in shelf.values() for reward in rewards)
    # The same milestones are checked in frontend/src/avatarMaker.test.ts.
    assert (extra_level("sticker", 24), extra_level("aura", 12), extra_level("backdrop", 12)) == (88, 99, 96)
    assert (extra_level("sticker", 25), extra_level("sticker", 35), extra_level("aura", 13)) == (6, 94, 5)
    assert (extra_level("hat", 1), extra_level("glasses", 1), extra_level("earring", 1)) == (3, 7, 15)
    assert (extra_level("garland", 12), extra_level("place", 24)) == (90, 96)


def test_trophies_ask_for_word_steps_and_not_for_experience() -> None:
    assert list(TROPHY_STEPS) == sorted(set(TROPHY_STEPS))
    assert not any(trophy["unlocked"] for trophy in reward_shelf(xp_threshold_for_level(100))["trophies"])
    assert sum(bool(trophy["unlocked"]) for trophy in reward_shelf(0, 20)["trophies"]) == 3


def test_a_trophy_is_worn_only_after_the_words_have_grown(repository: LearningRepository) -> None:
    holding = "me-" + "0" * 14 + "10"
    assert (avatar_steps(holding), avatar_steps("me-0000000000000"), avatar_steps("art-people-01")) == (3, 0, 0)
    with pytest.raises(ValueError, match="3 word steps"):
        repository.update_profile({"avatar_preset_id": holding})

    for word in ("שלום", "מים", "לחם"):
        item = repository.create_item({"hebrew_text": word, "translation_en": word})
        repository.submit_review(int(item["id"]), {"is_correct": True, "modality": "recognition"})
    status = repository.gamification_status()
    assert status["word_steps"] == repository.word_steps() >= 3
    assert status["rewards"]["trophies"][0]["unlocked"] is True
    assert repository.update_profile({"avatar_preset_id": holding})["avatar_preset_id"] == holding


def test_every_level_opens_something_new() -> None:
    def opened(level: int) -> int:
        shelf = reward_shelf(xp_threshold_for_level(level))
        by_level = [shelf[name] for name in shelf if name not in {"frames", "phrases"}]
        return sum(bool(reward["unlocked"]) for rewards in by_level for reward in rewards)

    assert [level for level in range(2, 101) if opened(level) == opened(level - 1)] == []


@pytest.mark.parametrize(
    ("field", "kind"),
    [
        ("profile_emblem_id", "emblem"),
        ("name_style_id", "name"),
        ("level_medal_id", "medal"),
        ("celebration_id", "party"),
    ],
)
def test_a_profile_style_is_kept_only_when_its_level_was_reached(
    repository: LearningRepository, field: str, kind: str
) -> None:
    assert repository.get_profile()[field] == ""
    assert repository.update_profile({field: f"{kind}-01"})[field] == f"{kind}-01"
    for refused in (f"{kind}-20", f"{kind}-99", "frame-01"):
        with pytest.raises(ValueError):
            repository.update_profile({field: refused})
    assert repository.get_profile()[field] == f"{kind}-01"
    assert repository.update_profile({field: ""})[field] == ""


def test_the_demo_shows_a_finished_day_with_its_chest_open(dictionary: DictionaryStore) -> None:
    store = DemoJourneyStore(lambda: [reviewed_concept(card) for card in dictionary.reviewed_cards()])
    demo = CloudLearningRepository(store, "demo", "Ivrit Sheli Demo", seed_demo=True)
    today = demo.gamification_status()["daily_tasks"]
    assert all(task["done"] == task["target"] for task in today["tasks"])
    assert (today["chest"], today["opened"]) == (6, True)


def test_the_demo_wears_only_what_its_level_opened(dictionary: DictionaryStore) -> None:
    store = DemoJourneyStore(lambda: [reviewed_concept(card) for card in dictionary.reviewed_cards()])
    demo = CloudLearningRepository(store, "demo", "Ivrit Sheli Demo", seed_demo=True)
    profile, shelf = demo.get_profile(), demo.gamification_status()["rewards"]
    earned = {reward["id"] for rewards in shelf.values() for reward in rewards if reward["unlocked"]}

    assert {
        profile[field]
        for field in ("profile_emblem_id", "name_style_id", "level_medal_id", "celebration_id", "profile_scene_id")
    } <= earned


def test_an_avatar_costs_as_much_as_its_most_valuable_extra() -> None:
    plain = "me-" + "0" * 10

    assert avatar_threshold(plain + "n") == avatar_threshold(plain + "n21") == 0
    assert avatar_threshold(plain + "o") == xp_threshold_for_level(8)
    assert avatar_threshold(plain + "z10") == xp_threshold_for_level(96)
    assert avatar_threshold(plain + "03c") == xp_threshold_for_level(99)
    assert avatar_threshold(plain + "0z0") == xp_threshold_for_level(94)
    assert avatar_threshold(plain + "00000o") == xp_threshold_for_level(96)
    assert avatar_threshold("me-0000000d00000000") == xp_threshold_for_level(3)
    with pytest.raises(ValueError):
        avatar_threshold(plain + "00z")


def test_a_locked_avatar_extra_is_refused_and_the_old_avatar_stays(repository: LearningRepository) -> None:
    worn = "me-0000000000012"
    with pytest.raises(ValueError):
        repository.update_profile({"avatar_preset_id": worn[:-2] + "30"})
    kept = worn[:-1] + "1"
    assert repository.update_profile({"avatar_preset_id": kept})["avatar_preset_id"] == kept
    with pytest.raises(ValueError):
        repository.update_profile({"avatar_preset_id": worn})
    assert repository.get_profile()["avatar_preset_id"] == kept


def test_a_learner_wears_what_they_earned_and_nothing_else(repository: LearningRepository) -> None:
    assert repository.update_profile({"avatar_frame_id": "frame-01"})["avatar_frame_id"] == "frame-01"
    with pytest.raises(ValueError):
        repository.update_profile({"avatar_frame_id": "frame-90"})
    with pytest.raises(ValueError):
        repository.update_profile({"profile_phrase_id": "phrase-40"})
    assert repository.get_profile()["avatar_frame_id"] == "frame-01"
    assert repository.update_profile({"avatar_frame_id": ""})["avatar_frame_id"] == ""


def test_word_progress_counts_every_reviewed_word_once(
    dictionary: DictionaryStore, repository: LearningRepository
) -> None:
    cards = dictionary.reviewed_cards()
    concept = reviewed_concept(cards[0])
    repository.get_or_create_dictionary_item(int(concept["dictionary_entry_id"]), dict(concept))
    states = repository.learning_states_for_sources([f"dictionary:{card['id']}" for card in cards])

    progress: dict[str, Any] = word_progress(cards, states)

    assert progress["total"] == sum(topic["total"] for topic in progress["categories"]) == 300
    assert progress["started"] == 1
    assert len({word["entry_id"] for topic in progress["categories"] for word in topic["words"]}) == 300


def test_demo_review_is_due_across_the_utc_day_boundary(
    dictionary: DictionaryStore, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A fresh demo and a cached one must both lead with a genuine review."""
    midnight = datetime(2026, 12, 28, tzinfo=timezone.utc)
    now = midnight

    def clock() -> datetime:
        return now

    # Both the demo cache and the scheduler import their own clock reference.
    monkeypatch.setattr("ivrit_sheli.demo_journey.utc_now", clock)
    monkeypatch.setattr("ivrit_sheli.repository.utc_now", clock)
    store = DemoJourneyStore(
        lambda: [reviewed_concept(card) for card in dictionary.reviewed_cards()]
    )
    for offset in (-1, 0, 14, 6 * 3600 - 1, 6 * 3600, 24 * 3600):
        now = midnight + timedelta(seconds=offset)
        demo = CloudLearningRepository(store, "demo", "Ivrit Sheli Demo", seed_demo=True)
        activity = demo.next_learning_core_activity()["activity"]
        assert activity["phase"] == "delayed_review", now
        assert activity["can_submit"] and activity["wait_until"] is None

        tables = store.read_state("demo")["tables"]
        review = next(r for r in tables["review_state"] if r["item_id"] == activity["item"]["id"])
        due = datetime.fromisoformat(review["due_at"])
        last = datetime.fromisoformat(review["last_reviewed_at"])
        assert review["repetitions"] > 0
        assert due.date() == now.date() - timedelta(days=1)
        assert last + timedelta(days=review["interval_days"]) == due
        assert all(datetime.fromisoformat(row["created_at"]) <= now for row in tables["attempts"])


def test_the_demo_shows_a_journey_and_forgets_every_change(dictionary: DictionaryStore) -> None:
    store = DemoJourneyStore(
        lambda: [reviewed_concept(card) for card in dictionary.reviewed_cards()]
    )
    demo = CloudLearningRepository(store, "demo", "Ivrit Sheli Demo", seed_demo=True)
    status = demo.gamification_status()

    assert status["streak_days"] == 14
    assert status["xp"]["level"] >= 5
    assert demo.get_profile()["avatar_frame_id"] in {
        frame["id"] for frame in status["rewards"]["frames"] if frame["unlocked"]
    }

    before = demo.dashboard()["stats"]["total_items"]
    demo.create_item({"hebrew_text": "בדיקה", "translation_en": "test"})
    again = CloudLearningRepository(store, "demo", "Ivrit Sheli Demo", seed_demo=True)
    assert again.dashboard()["stats"]["total_items"] == before


def test_the_daily_goals_pay_once_and_only_when_all_three_are_done(
    repository: LearningRepository,
) -> None:
    repository.update_profile({"daily_minutes": 5})
    items = [
        int(repository.create_item({"hebrew_text": word, "translation_en": word})["id"])
        for word in ("שלום", "מים", "לחם")
    ]

    def paid() -> int:
        rows = "SELECT COUNT(*) FROM xp_ledger WHERE source_type = 'daily_tasks'"
        return int(repository.database.connect().execute(rows).fetchone()[0])

    def answer(item_id: int, modality: str) -> None:
        repository.submit_review(item_id, {"is_correct": True, "modality": modality})

    for turn in range(6):
        answer(items[turn % 2], "recognition")
    assert paid() == 0

    for turn in range(4):
        answer(items[2], ("speaking", "production")[turn % 2])
    tasks = repository.gamification_status()["daily_tasks"]["tasks"]
    assert [task["target"] for task in tasks] == [4, 2, 1]
    assert all(task["done"] == task["target"] for task in tasks)
    assert paid() == 1
    answer(items[0], "speaking")
    assert paid() == 1


def test_every_seventh_chest_is_the_big_one_and_a_missed_day_costs_nothing(repository: LearningRepository) -> None:
    assert [chest_bonus(number) for number in (1, 6, 7, 8, 14)] == [25, 25, 100, 25, 100]
    waiting = repository.gamification_status()["daily_tasks"]
    assert (waiting["chest"], waiting["chests"], waiting["opened"], waiting["bonus"]) == (1, 7, False, 25)

    connection = repository.database.connect()
    connection.executemany(
        "INSERT INTO xp_ledger(action, amount, source_type, source_id, metadata_json, created_at)"
        " VALUES('daily_tasks', 25, 'daily_tasks', ?, '{}', ?)",
        [(day, f"{day}T10:00:00+00:00") for day in ("2026-01-02", "2026-01-03", "2026-02-10", "2026-03-01", "2026-03-20", "2026-05-05")],
    )
    waiting = repository.gamification_status()["daily_tasks"]
    assert (waiting["chest"], waiting["opened"], waiting["bonus"]) == (7, False, 100)


def test_goals_follow_the_planned_minutes_and_change_the_skill_each_day() -> None:
    first = daily_tasks(date(2026, 1, 1), 5, {"answers": 99})
    second = daily_tasks(date(2026, 1, 2), 45, {})

    assert [task["target"] for task in first] == [4, 2, 1]
    assert first[0]["done"] == 4
    assert [task["target"] for task in second] == [7, 5, 1]
    assert {(goals[2]["key"], goals[2]["target"]) for goals in (first, second)} == {("speaking", 1), ("production", 1)}


def test_a_speaking_day_can_be_finished_in_writing() -> None:
    speaking_day = next(
        date(2026, 1, day) for day in (1, 2) if date(2026, 1, day).toordinal() % 2
    )
    goal = daily_tasks(speaking_day, 10, {"production": 1})[2]
    assert goal == {"key": "speaking", "target": 1, "done": 1}


def test_the_streak_waits_until_the_day_ends() -> None:
    database = Database(Path(":memory:"))
    database.initialize()
    repository = LearningRepository(database)
    connection = database.connect()

    def practise(days_ago: int) -> None:
        moment = datetime.now(timezone.utc) - timedelta(days=days_ago)
        connection.execute(
            "INSERT INTO user_events (event_type, payload_json, created_at) VALUES ('review_submitted', '{}', ?)",
            (moment.isoformat(),),
        )

    practise(1)
    practise(2)
    assert repository._calculate_streak(connection) >= 2
    practise(0)
    assert repository._calculate_streak(connection) >= 3
