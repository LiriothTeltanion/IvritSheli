"""
Module: profile rewards
Purpose: Decide which frames, phrases, scenes, avatar extras and profile styles a learner's experience has unlocked.
Author: Kevin "Lirioth" Cusnir
Date: 2026-12-27 | TZ: Asia/Jerusalem
Notes: Only the rule lives here. How a frame looks and what a phrase says is a frontend catalogue.
"""

from __future__ import annotations

import math
from functools import partial

from ivrit_sheli.gamification import xp_threshold_for_level

FRAME_COUNT = 90
PHRASE_COUNT = 40
SCENE_COUNT = 22
# Every learner starts with something to choose from, before earning any experience.
FREE_FRAMES = 3
FREE_PHRASES = 2
FREE_SCENES = 2
LEVELS_PER_SCENE = 5
STICKER_COUNT = 24
AURA_COUNT = 12
BACKDROP_COUNT = 12
# Four ways to style the profile. With the older collections, every level from 2 to 100 opens something.
STYLE_LEVELS: dict[str, tuple[int, ...]] = {
    "emblem": (1, *range(5, 89, 4), 89, 91, 92, 93, 94, 97, 98, 100),
    "name": (1, 1, *range(2, 90, 4)),
    "medal": (1, 1, *range(3, 91, 4)),
    "party": (1, 1, *range(5, 85, 4)),
}
# An avatar code is `me-` and one base-36 digit per part. These are the digits that hold something earned.
AVATAR_PREFIX = "me-"
SCENE_DIGIT = 10
STICKER_DIGIT = 11
AURA_DIGIT = 12
# The background digit counts from zero, and its first options are open to everyone.
OPEN_BACKDROPS = 24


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


def extra_level(kind: str, position: int) -> int:
    """Return the level that opens one avatar extra.

    Two stickers and one light are open from the start. After that a sticker arrives every four levels, a light every
    nine and a painted background every eight, so the three rarely land on the same day.

    Args:
        kind: `sticker`, `aura` or `backdrop`.
        position: One-based place in the collection.

    Returns:
        Level from 1 to 100.

    Raises:
        ValueError: If the extra does not exist.

    Example:
        >>> extra_level("sticker", 3), extra_level("aura", 12), extra_level("backdrop", 1)
        (4, 99, 8)
    """
    count, free, step = {
        "sticker": (STICKER_COUNT, 2, 4),
        "aura": (AURA_COUNT, 1, 9),
        "backdrop": (BACKDROP_COUNT, 0, 8),
    }.get(kind, (0, 0, 0))
    if not 1 <= position <= count:
        raise ValueError("This avatar extra does not exist")
    return max(1, (position - free) * step)


def extra_threshold(kind: str, position: int) -> int:
    """Return the total experience at which one avatar extra opens.

    Args:
        kind: `sticker`, `aura` or `backdrop`.
        position: One-based place in the collection.

    Returns:
        Experience needed, which is where its level starts.

    Example:
        >>> extra_threshold("sticker", 1)
        0
    """
    return xp_threshold_for_level(extra_level(kind, position))


def style_level(kind: str, position: int) -> int:
    """Return the level that opens one profile style.

    Args:
        kind: `emblem`, `name`, `medal` or `party`, which is a celebration.
        position: One-based place in the collection.

    Returns:
        Level from 1 to 100.

    Raises:
        ValueError: If the style does not exist.

    Example:
        >>> style_level("name", 3), style_level("emblem", 30)
        (2, 100)
    """
    levels = STYLE_LEVELS.get(kind, ())
    if not 1 <= position <= len(levels):
        raise ValueError("This profile style does not exist")
    return levels[position - 1]


def style_threshold(kind: str, position: int) -> int:
    """Return the total experience at which one profile style opens.

    Example:
        >>> style_threshold("medal", 1)
        0
    """
    return xp_threshold_for_level(style_level(kind, position))


def avatar_threshold(avatar_id: str) -> int:
    """Return the experience needed to wear an avatar, which is that of its most valuable extra.

    Args:
        avatar_id: Id of a ready portrait, or the code of a made avatar.

    Returns:
        Experience needed. Portraits and avatars without extras are free.

    Raises:
        ValueError: If the code names an extra that does not exist.

    Example:
        >>> avatar_threshold("art-people-01"), avatar_threshold("me-00000000000")
        (0, 0)
    """
    if not avatar_id.startswith(AVATAR_PREFIX):
        return 0
    digits = avatar_id[len(AVATAR_PREFIX) :]

    def option(digit: int) -> int:
        # Codes saved before stickers and lights existed are shorter, and mean "none" for both.
        return int(digits[digit], 36) if len(digits) > digit and digits[digit] != "-" else 0

    extras = (
        ("backdrop", option(SCENE_DIGIT) - OPEN_BACKDROPS + 1),
        ("sticker", option(STICKER_DIGIT)),
        ("aura", option(AURA_DIGIT)),
    )
    return max([0, *(extra_threshold(kind, position) for kind, position in extras if position > 0)])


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
        if kind in {"sticker", "aura", "backdrop"}:
            return extra_threshold(kind, int(number))
        if kind in STYLE_LEVELS:
            return style_threshold(kind, int(number))
    raise ValueError("This reward does not exist")


def reward_shelf(total_xp: int) -> dict[str, list[dict[str, object]]]:
    """List every collection with what the learner has already unlocked.

    Args:
        total_xp: Lifetime experience.

    Returns:
        Frames, phrases, scenes, avatar extras and profile styles in unlocking order. A style also says its level.

    Example:
        >>> sum(bool(item["unlocked"]) for item in reward_shelf(0)["frames"])
        3
    """
    shelf: dict[str, list[dict[str, object]]] = {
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
            ("stickers", "sticker", STICKER_COUNT, partial(extra_threshold, "sticker")),
            ("auras", "aura", AURA_COUNT, partial(extra_threshold, "aura")),
            ("backdrops", "backdrop", BACKDROP_COUNT, partial(extra_threshold, "backdrop")),
        )
    }
    for name, kind in (("emblems", "emblem"), ("names", "name"), ("medals", "medal"), ("parties", "party")):
        shelf[name] = [
            {
                "id": f"{kind}-{position:02d}",
                "required_xp": style_threshold(kind, position),
                "unlocked": total_xp >= style_threshold(kind, position),
                "level": level,
            }
            for position, level in enumerate(STYLE_LEVELS[kind], start=1)
        ]
    return shelf
