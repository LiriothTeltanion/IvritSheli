"""
Module: profile rewards
Purpose: Decide which frames, phrases, scenes, avatar extras and profile styles a learner's experience has unlocked.
Author: Kevin "Lirioth" Cusnir
Date: 2026-12-27 | TZ: Asia/Jerusalem
Notes: Only the rule lives here. How a frame looks and what a phrase says is a frontend catalogue.
"""

from __future__ import annotations

import math
from dataclasses import dataclass

from ivrit_sheli.gamification import xp_threshold_for_level

FRAME_COUNT = 90
PHRASE_COUNT = 40
SCENE_COUNT = 22
# Every learner starts with something to choose from, before earning any experience.
FREE_FRAMES = 3
FREE_PHRASES = 2
FREE_SCENES = 2
LEVELS_PER_SCENE = 5
# Four ways to style the profile. With the older collections, every level from 2 to 100 opens something.
STYLE_LEVELS: dict[str, tuple[int, ...]] = {
    "emblem": (1, *range(5, 89, 4), 89, 91, 92, 93, 94, 97, 98, 100),
    "name": (1, 1, *range(2, 90, 4)),
    "medal": (1, 1, *range(3, 91, 4)),
    "party": (1, 1, *range(5, 85, 4)),
}


@dataclass(frozen=True, slots=True)
class AvatarExtra:
    """Where an avatar code keeps one kind of extra, and the level that opens each of them.

    Args:
        digit: Zero-based place in the code, after `me-`.
        first: The option that is the first extra. Lower options are open to everyone.
        levels: One level per extra, in the order the options were added.

    Example:
        >>> AVATAR_EXTRAS["garland"].digit
        13
    """

    digit: int
    first: int
    levels: tuple[int, ...]


# An avatar code is `me-` and one base-36 digit per part. New options are added at the end of a digit, so an extra that
# came later can open sooner. `frontend/src/avatarMaker.ts` holds the same table, and both sides test its milestones.
AVATAR_PREFIX = "me-"
AVATAR_EXTRAS: dict[str, AvatarExtra] = {
    "glasses": AvatarExtra(5, 7, tuple(range(7, 88, 16))),
    "earring": AvatarExtra(6, 2, tuple(range(15, 96, 16))),
    "hat": AvatarExtra(7, 13, tuple(range(3, 92, 8))),
    "backdrop": AvatarExtra(10, 24, tuple(range(8, 97, 8))),
    "sticker": AvatarExtra(11, 1, (1, 1, *range(4, 89, 4), *range(6, 79, 8), 94)),
    "aura": AvatarExtra(12, 1, (1, *range(9, 100, 9), *range(5, 94, 8))),
    "garland": AvatarExtra(13, 1, tuple(range(2, 91, 8))),
    "place": AvatarExtra(15, 1, tuple(range(4, 97, 4))),
}
TROPHY_DIGIT = 14
# A trophy is not bought with a level. It asks for word steps: one for every level that any word has gained.
TROPHY_STEPS: tuple[int, ...] = (
    *(3, 10, 20, 35, 50, 70, 95, 125, 160, 200, 250, 300),
    *(360, 430, 500, 600, 700, 850, 1000, 1200, 1450, 1700, 2050, 2400),
)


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

    Args:
        kind: A key of `AVATAR_EXTRAS`, such as `sticker`, `aura` or `hat`.
        position: One-based place in the collection.

    Returns:
        Level from 1 to 100.

    Raises:
        ValueError: If the extra does not exist.

    Example:
        >>> extra_level("sticker", 3), extra_level("aura", 12), extra_level("backdrop", 1)
        (4, 99, 8)
    """
    extra = AVATAR_EXTRAS.get(kind)
    if extra is None or not 1 <= position <= len(extra.levels):
        raise ValueError("This avatar extra does not exist")
    return extra.levels[position - 1]


def extra_threshold(kind: str, position: int) -> int:
    """Return the total experience at which one avatar extra opens.

    Args:
        kind: A key of `AVATAR_EXTRAS`.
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


def _avatar_option(avatar_id: str, digit: int) -> int:
    """Read one digit of an avatar code. Codes saved before a part existed are shorter, and mean "none" for it."""
    digits = avatar_id[len(AVATAR_PREFIX) :] if avatar_id.startswith(AVATAR_PREFIX) else ""
    return int(digits[digit], 36) if len(digits) > digit and digits[digit] != "-" else 0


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
    prices = [0]
    for kind, extra in AVATAR_EXTRAS.items():
        position = _avatar_option(avatar_id, extra.digit) - extra.first + 1
        if position > 0:
            prices.append(extra_threshold(kind, position))
    return max(prices)


def trophy_steps(position: int) -> int:
    """Return the word steps that win one trophy.

    Args:
        position: One-based place in the collection.

    Returns:
        Steps needed, where a step is one level gained by any word.

    Raises:
        ValueError: If the trophy does not exist.

    Example:
        >>> trophy_steps(1), trophy_steps(24)
        (3, 2400)
    """
    if not 1 <= position <= len(TROPHY_STEPS):
        raise ValueError("This trophy does not exist")
    return TROPHY_STEPS[position - 1]


def avatar_steps(avatar_id: str) -> int:
    """Return the word steps needed to wear an avatar, which are those of the trophy it holds.

    Args:
        avatar_id: Id of a ready portrait, or the code of a made avatar.

    Returns:
        Steps needed, or zero without a trophy.

    Raises:
        ValueError: If the code names a trophy that does not exist.

    Example:
        >>> avatar_steps("me-00000000000"), avatar_steps("me-0000000000000020")
        (0, 10)
    """
    trophy = _avatar_option(avatar_id, TROPHY_DIGIT)
    return trophy_steps(trophy) if trophy else 0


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
        if kind in AVATAR_EXTRAS:
            return extra_threshold(kind, int(number))
        if kind in STYLE_LEVELS:
            return style_threshold(kind, int(number))
    raise ValueError("This reward does not exist")


def reward_shelf(total_xp: int, word_steps: int = 0) -> dict[str, list[dict[str, object]]]:
    """List every collection with what the learner has already unlocked.

    Args:
        total_xp: Lifetime experience.
        word_steps: Levels gained by all the learner's words together, which win the trophies.

    Returns:
        Frames, phrases, scenes, avatar extras and profile styles in unlocking order. What opens at a level also says it,
        and a trophy says its steps.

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
    for name, kind in (
        *(("hats", "hat"), ("glasses", "glasses"), ("earrings", "earring"), ("stickers", "sticker")),
        *(("auras", "aura"), ("garlands", "garland"), ("backdrops", "backdrop"), ("places", "place")),
    ):
        levels = AVATAR_EXTRAS[kind].levels
        shelf[name] = [
            {
                "id": f"{kind}-{position:02d}",
                "required_xp": xp_threshold_for_level(level),
                "unlocked": total_xp >= xp_threshold_for_level(level),
                "level": level,
            }
            for level, position in sorted(zip(levels, range(1, len(levels) + 1), strict=True))
        ]
    shelf["trophies"] = [
        {
            "id": f"trophy-{position:02d}",
            "required_xp": 0,
            "required_steps": steps,
            "unlocked": word_steps >= steps,
        }
        for position, steps in enumerate(TROPHY_STEPS, start=1)
    ]
    return shelf
