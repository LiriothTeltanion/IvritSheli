"""Choose which reviewed dictionary words a daily practice session introduces.

The rules are pure: the caller supplies the reviewed catalog and the words the learner
already has. Every reviewed word is reachable, nearest level first, and the words of one
day come from different themes: near-synonyms learned together are easier to confuse.
"""

from __future__ import annotations

from collections.abc import Collection, Mapping, Sequence
from difflib import SequenceMatcher
from typing import Any

from ivrit_sheli.gamification import word_level

_LEVEL_PATHS: dict[str, tuple[str, ...]] = {
    "A0": ("A0", "A1", "A2"),
    "A1": ("A1", "A0", "A2"),
    "A2": ("A2", "A1", "A0"),
}

# Curriculum lesson that receives the evidence for each reviewed theme.
_LESSON_BY_THEME: dict[tuple[str, str], str] = {
    ("A0", "greetings"): "a0.greetings",
    ("A0", "food"): "a0.survival",
    ("A0", "home"): "a0.survival",
    ("A0", "places"): "a0.survival",
    ("A0", "shopping"): "a0.survival",
    ("A1", "places"): "a1.people_places",
    ("A1", "nature"): "a1.people_places",
    ("A1", "transport"): "a1.people_places",
    ("A1", "feelings"): "a1.agreement",
    ("A1", "colors"): "a1.agreement",
    ("A1", "market"): "a1.questions",
    ("A2", "actions"): "a2.common_verbs",
    ("A2", "communication"): "a2.conversation",
    ("A2", "register"): "a2.conversation",
}
_LESSON_BY_LEVEL = {
    "A0": "a0.first_sentences",
    "A1": "a1.daily_life",
    "A2": "a2.independence",
}

# Learner goals that make a theme more relevant. Goals outside this table do not reorder.
_GOAL_THEMES: dict[str, frozenset[str]] = {
    "daily_life": frozenset({"greetings", "food", "home", "shopping", "time", "transport", "market", "clothes"}),
    "workplace": frozenset({"work", "bureaucracy", "services"}),
    "speaking": frozenset({"greetings", "communication", "autonomy", "register", "feelings"}),
}


def reviewed_concept(card: Mapping[str, Any]) -> dict[str, Any]:
    """Turn one reviewed dictionary card into a practice concept."""
    level = str(card.get("level") or "A0")
    theme = str(card.get("category") or "")
    sense: Mapping[str, Any] = next(
        (item for item in card.get("senses", []) if item.get("visual") is not None),
        {},
    )
    return {
        "concept_key": f"dictionary:{int(card['id'])}",
        "dictionary_entry_id": int(card["id"]),
        "lesson_key": _LESSON_BY_THEME.get((level, theme), _LESSON_BY_LEVEL.get(level, "a0.first_sentences")),
        "hebrew_text": str(card["word"]),
        "hebrew_with_niqqud": card.get("display_niqqud"),
        "transliteration": card.get("romanization"),
        "translation_en": sense.get("gloss_en"),
        "translation_es": sense.get("gloss_es"),
        "visual_id": (card.get("visual") or {}).get("key"),
        "visual": card.get("visual"),
        "example": next(
            (
                {
                    field: example.get(field)
                    for field in ("hebrew_text", "romanization", "translation_en", "translation_es")
                }
                for example in card.get("examples", [])
            ),
            None,
        ),
        "level": level,
        "theme": theme,
        "item_type": card.get("pos") or "word",
        "root": card.get("root"),
        "binyan": card.get("binyan"),
        "grammatical_gender": card.get("gender"),
        "source": "reviewed_starter",
    }


def similar_words(
    concept: Mapping[str, Any],
    catalog: Sequence[Mapping[str, Any]],
    count: int = 3,
) -> list[str]:
    """Return reviewed words that look like the answer, so choosing means really reading.

    Spelling decides first and the kind of word breaks ties. Words sharing a translation with
    the answer are left out: they would be a second correct choice. So are expressions that
    share a whole word with it, such as ועד בית for בית: they give the answer away.
    """
    word = str(concept["hebrew_text"])
    meanings = {
        str(concept[field]).casefold()
        for field in ("translation_en", "translation_es")
        if concept.get(field)
    }
    ranked: dict[str, tuple[float, bool]] = {}
    for other in catalog:
        spelling = str(other["hebrew_text"])
        shared = {str(other.get(f) or "").casefold() for f in ("translation_en", "translation_es")}
        if set(word.split()) & set(spelling.split()) or meanings & shared:
            continue
        likeness = SequenceMatcher(None, word, spelling, autojunk=False).ratio()
        ranked.setdefault(spelling, (likeness, other.get("item_type") == concept.get("item_type")))
    return sorted(ranked, key=lambda item: (*(-value for value in ranked[item]), item))[: max(0, count)]


def new_words(
    catalog: Sequence[Mapping[str, Any]],
    known_words: Collection[str],
    *,
    band: str,
    goals: Sequence[str] = (),
    count: int = 3,
) -> list[dict[str, Any]]:
    """Return up to ``count`` unseen words nearest the learner's level, one per theme.

    Within a level the least-started theme goes first, so every theme advances evenly. A tie
    goes to the learner's strongest goal, then to the editorial order of the catalog. A theme
    only repeats on the same day when its level has no other theme left.
    """
    levels = _LEVEL_PATHS.get(band.upper(), _LEVEL_PATHS["A2"])
    themes: dict[tuple[str, str], list[Mapping[str, Any]]] = {}
    started: dict[tuple[str, str], int] = {}
    for concept in catalog:
        key = (str(concept.get("level")), str(concept.get("theme")))
        themes.setdefault(key, [])
        started.setdefault(key, 0)
        if str(concept["hebrew_text"]) in known_words:
            started[key] += 1
        else:
            themes[key].append(concept)

    def goal_rank(theme: str) -> int:
        return next(
            (index for index, goal in enumerate(goals) if theme in _GOAL_THEMES.get(goal, ())),
            len(goals),
        )

    editorial = {key: index for index, key in enumerate(themes)}
    order = sorted(
        (key for key, words in themes.items() if words and key[0] in levels),
        key=lambda key: (levels.index(key[0]), started[key], goal_rank(key[1]), editorial[key]),
    )
    picked: list[dict[str, Any]] = []
    for level in levels:
        queues = [themes[key] for key in order if key[0] == level]
        for turn in range(max((len(queue) for queue in queues), default=0)):
            picked.extend(dict(queue[turn]) for queue in queues if turn < len(queue))
    return picked[: max(0, count)]


def word_progress(
    cards: Sequence[Mapping[str, Any]],
    states: Mapping[str, Mapping[str, Any]],
) -> dict[str, Any]:
    """Group the reviewed words by category with what this learner has done with each.

    Args:
        cards: Reviewed dictionary cards in editorial order.
        states: Learner state keyed by `dictionary:<id>`.

    Returns:
        Totals, and one group per category with its words.

    Example:
        >>> word_progress([], {})["total"]
        0
    """
    groups: dict[str, list[dict[str, Any]]] = {}
    for card in cards:
        state = states.get(f"dictionary:{int(card['id'])}")
        status = str(state["status"]) if state else "new"
        sense: Mapping[str, Any] = next(
            (item for item in card.get("senses", []) if item.get("visual") is not None), {}
        )
        groups.setdefault(str(card.get("category") or "other"), []).append(
            {
                "entry_id": int(card["id"]),
                "hebrew": str(card["word"]),
                "translation_en": sense.get("gloss_en"),
                "translation_es": sense.get("gloss_es"),
                "visual": card.get("visual"),
                "status": status,
                "due": bool(state and state["due_state"] == "due"),
                "xp": int(state["xp"]) if state else 0,
                "level": word_level(int(state["xp"])) if state else 0,
            }
        )

    def count(words: Sequence[Mapping[str, Any]], *statuses: str) -> int:
        return sum(word["status"] in statuses for word in words)

    categories = [
        {
            "category": category,
            "total": len(words),
            "started": len(words) - count(words, "new"),
            "mastered": count(words, "mastered"),
            "due": sum(bool(word["due"]) for word in words),
            "words": words,
        }
        for category, words in groups.items()
    ]
    everything = [word for words in groups.values() for word in words]
    return {
        "total": len(everything),
        "started": len(everything) - count(everything, "new"),
        "mastered": count(everything, "mastered"),
        "due": sum(bool(word["due"]) for word in everything),
        "categories": categories,
    }
