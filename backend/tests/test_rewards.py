"""Profile rewards, word progress by topic, and the sample learner of the public demo."""

from __future__ import annotations

from datetime import date
from pathlib import Path
from typing import Any

import pytest

from ivrit_sheli.cloud_repository import CloudLearningRepository
from ivrit_sheli.database import Database
from ivrit_sheli.demo_journey import DemoJourneyStore
from ivrit_sheli.dictionary import DictionaryStore
from ivrit_sheli.gamification import daily_tasks, xp_threshold_for_level
from ivrit_sheli.practice_catalog import reviewed_concept, word_progress
from ivrit_sheli.repository import LearningRepository
from ivrit_sheli.rewards import (
    FRAME_COUNT,
    PHRASE_COUNT,
    SCENE_COUNT,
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
        # Every collection but the earned backgrounds has something for the first day.
        assert (prices[0] == 0) is (name != "backdrops")


def test_a_reward_opens_exactly_at_its_price() -> None:
    price = reward_threshold("frame-20")

    def is_open(total_xp: int) -> object:
        return reward_shelf(total_xp)["frames"][19]["unlocked"]

    assert price > 0
    assert is_open(price - 1) is False
    assert is_open(price) is True


@pytest.mark.parametrize("reward_id", ["frame-00", "frame-91", "phrase-41", "scene-23", "sticker-25", "aura-13", "backdrop-13", "emblem-31", "name-25", "medal-25", "party-23", "hat-01", "frame-1"])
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


def test_the_shelf_offers_three_hundred_rewards_and_the_last_arrives_near_the_top() -> None:
    shelf = reward_shelf(xp_threshold_for_level(100))

    assert sum(len(rewards) for rewards in shelf.values()) == 300
    assert all(reward["unlocked"] for name in ("stickers", "auras", "backdrops") for reward in shelf[name])
    assert (extra_level("sticker", 24), extra_level("aura", 12), extra_level("backdrop", 12)) == (88, 99, 96)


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
    with pytest.raises(ValueError):
        avatar_threshold(plain + "0z0")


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

    assert progress["total"] == sum(topic["total"] for topic in progress["categories"]) == 240
    assert progress["started"] == 1
    assert len({word["entry_id"] for topic in progress["categories"] for word in topic["words"]}) == 240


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
    assert [(task["done"], task["target"]) for task in tasks] == [(5, 5), (3, 3), (2, 2)]
    assert paid() == 1
    answer(items[0], "speaking")
    assert paid() == 1


def test_goals_follow_the_planned_minutes_and_change_the_skill_each_day() -> None:
    first = daily_tasks(date(2026, 1, 1), 5, {"answers": 99})
    second = daily_tasks(date(2026, 1, 2), 45, {})

    assert [task["target"] for task in first] == [5, 3, 2]
    assert first[0]["done"] == 5
    assert [task["target"] for task in second] == [30, 15, 2]
    assert {first[2]["key"], second[2]["key"]} == {"speaking", "production"}
