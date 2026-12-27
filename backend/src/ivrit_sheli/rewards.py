"""
Module: profile rewards
Purpose: Decide which avatar frames, Hebrew phrases and profile scenes a learner's experience has unlocked.
Author: Kevin "Lirioth" Cusnir
Date: 2026-12-27 | TZ: Asia/Jerusalem
Notes: Only the rule lives here. How a frame looks and what a phrase says is a frontend catalogue.
"""

from __future__ import annotations

import math

from ivrit_sheli.gamification import xp_threshold_for_level

FRAME_COUNT = 90
PHRASE_COUNT = 40
SCENE_COUNT = 22
# Every learner starts with something to choose from, before earning any experience.
FREE_FRAMES = 3
FREE_PHRASES = 2
FREE_SCENES = 2
LEVELS_PER_SCENE = 5


def _threshold(position: int, free: int, step: int) -> int:
    """Return the experience a position costs, rising gently and rounded to tens."""
    if position <= free:
        return 0
    return max(10, round(step * math.pow(position - free, 1.6) / 10) * 10)


def frame_threshold(position: int) -> int:
    """Return the total experience that unlocks one frame.

    Args:
        position: One-based place in the collection.

    Returns:
        Experience needed. The first frames are free.

    Raises:
        ValueError: If the frame does not exist.

    Example:
        >>> frame_threshold(1), frame_threshold(4)
        (0, 20)
    """
    if not 1 <= position <= FRAME_COUNT:
        raise ValueError(f"A frame position goes from 1 to {FRAME_COUNT}")
    return _threshold(position, FREE_FRAMES, 15)


def phrase_threshold(position: int) -> int:
    """Return the total experience that unlocks one Hebrew phrase.

    Args:
        position: One-based place in the collection.

    Returns:
        Experience needed. The first phrases are free.

    Raises:
        ValueError: If the phrase does not exist.

    Example:
        >>> phrase_threshold(2)
        0
    """
    if not 1 <= position <= PHRASE_COUNT:
        raise ValueError(f"A phrase position goes from 1 to {PHRASE_COUNT}")
    return _threshold(position, FREE_PHRASES, 25)


def scene_threshold(position: int) -> int:
    """Return the total experience that unlocks one profile scene.

    Scenes follow the learner's level: two are free, then one arrives every five levels up to level 100.

    Args:
        position: One-based place in the collection.

    Returns:
        Experience needed, which is where that level starts.

    Raises:
        ValueError: If the scene does not exist.

    Example:
        >>> scene_threshold(2), scene_threshold(3) == xp_threshold_for_level(5)
        (0, True)
    """
    if not 1 <= position <= SCENE_COUNT:
        raise ValueError(f"A scene position goes from 1 to {SCENE_COUNT}")
    if position <= FREE_SCENES:
        return 0
    return xp_threshold_for_level((position - FREE_SCENES) * LEVELS_PER_SCENE)


def reward_threshold(reward_id: str) -> int:
    """Return the experience behind an id such as `frame-07` or `phrase-12`.

    Args:
        reward_id: Stable reward identifier.

    Returns:
        Experience needed to wear it.

    Raises:
        ValueError: If the id is not part of the collection.

    Example:
        >>> reward_threshold("frame-01")
        0
    """
    kind, _, number = reward_id.partition("-")
    if number.isascii() and number.isdigit() and number == f"{int(number):02d}":
        if kind == "frame":
            return frame_threshold(int(number))
        if kind == "phrase":
            return phrase_threshold(int(number))
        if kind == "scene":
            return scene_threshold(int(number))
    raise ValueError("This reward does not exist")


def reward_shelf(total_xp: int) -> dict[str, list[dict[str, object]]]:
    """List every collection with what the learner has already unlocked.

    Args:
        total_xp: Lifetime experience.

    Returns:
        Frames, phrases and scenes in unlocking order.

    Example:
        >>> sum(bool(item["unlocked"]) for item in reward_shelf(0)["frames"])
        3
    """
    return {
        name: [
            {
                "id": f"{kind}-{position:02d}",
                "required_xp": threshold(position),
                "unlocked": total_xp >= threshold(position),
            }
            for position in range(1, count + 1)
        ]
        for name, kind, count, threshold in (
            ("frames", "frame", FRAME_COUNT, frame_threshold),
            ("phrases", "phrase", PHRASE_COUNT, phrase_threshold),
            ("scenes", "scene", SCENE_COUNT, scene_threshold),
        )
    }
