"""Profile rewards, word progress by topic, and the sample learner of the public demo."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import pytest

from ivrit_sheli.cloud_repository import CloudLearningRepository
from ivrit_sheli.database import Database
from ivrit_sheli.demo_journey import DemoJourneyStore
from ivrit_sheli.dictionary import DictionaryStore
from ivrit_sheli.practice_catalog import reviewed_concept, word_progress
from ivrit_sheli.repository import LearningRepository
from ivrit_sheli.rewards import FRAME_COUNT, PHRASE_COUNT, reward_shelf, reward_threshold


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
    for rewards in shelf.values():
        prices = [reward["required_xp"] for reward in rewards]
        assert prices == sorted(prices)  # type: ignore[type-var]
        assert prices[0] == 0


def test_a_reward_opens_exactly_at_its_price() -> None:
    price = reward_threshold("frame-20")

    def is_open(total_xp: int) -> object:
        return reward_shelf(total_xp)["frames"][19]["unlocked"]

    assert price > 0
    assert is_open(price - 1) is False
    assert is_open(price) is True


@pytest.mark.parametrize("reward_id", ["frame-00", "frame-91", "phrase-41", "hat-01", "frame-1"])
def test_an_unknown_reward_has_no_price(reward_id: str) -> None:
    with pytest.raises(ValueError):
        reward_threshold(reward_id)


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
