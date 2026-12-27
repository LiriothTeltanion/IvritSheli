import { describe, expect, it } from 'vitest';
import { avatarLevel, AVATAR_LOOKS, AVATAR_PARTS, decodeAvatar, encodeAvatar, extraReward, optionLevel, optionSteps, paintPixels, randomAvatar } from './avatarMaker';
import { AVATAR_PRESETS, avatarSource } from './profileAvatarPresets';

const PIECES = new Set(Object.keys(import.meta.glob('../public/assets/avatars/kit/*.webp', { query: '?url' })));
const OPTIONS = Object.fromEntries(AVATAR_PARTS);
const paint = (pixel: number[], ...how: Parameters<typeof paintPixels> extends [unknown, infer P] ? [P] : never): number[] => {
  const pixels = Uint8ClampedArray.from(pixel);
  paintPixels(pixels, how[0]);
  return [...pixels];
};

describe('avatar maker', () => {
  it('keeps a recipe through its saved id, within what the profile field accepts', () => {
    for (let step = 0; step < 60; step += 1) {
      const recipe = randomAvatar(() => (step * 0.37 + 0.011) % 1, 100);
      const id = encodeAvatar(recipe);
      expect(id).toMatch(/^[a-z0-9-]{1,64}$/);
      expect(decodeAvatar(id)).toEqual(recipe);
    }
  });

  it('refuses ids that are not complete recipes', () => {
    const zeros = '0'.repeat(AVATAR_PARTS.length);
    expect(decodeAvatar(`me-${zeros}`)).not.toBeNull();
    for (const id of ['', undefined, 'art-people-01', `me-${zeros}0`, `me-${zeros.slice(1)}`, `me-z${zeros.slice(1)}`, `me--${zeros.slice(1)}`]) {
      expect(decodeAvatar(id), String(id)).toBeNull();
    }
  });

  it('has a painted piece on disk for every option', () => {
    const files: Array<[string, number]> = [
      ['face', OPTIONS.face!], ['clothes', OPTIONS.clothes!],
      // Option zero of these parts means "none", so it needs no picture.
      ['hair', OPTIONS.hair! - 1], ['beard', OPTIONS.beard! - 1], ['glasses', OPTIONS.glasses! - 1],
      ['earrings', OPTIONS.earrings! - 1], ['hat', OPTIONS.hat! - 1], ['sticker', OPTIONS.sticker! - 1],
      ['garland', OPTIONS.garland! - 1], ['trophy', OPTIONS.trophy! - 1],
    ];
    for (const [kind, count] of files) {
      for (let index = 1; index <= count; index += 1) {
        const file = `../public/assets/avatars/kit/${kind}-${String(index).padStart(2, '0')}.webp`;
        expect(PIECES.has(file), file).toBe(true);
      }
    }
  });

  it('still reads an avatar saved before stickers, and one saved before trophies', () => {
    const today = encodeAvatar(AVATAR_LOOKS[3]!);
    expect(decodeAvatar(today.slice(0, -5))).toEqual(AVATAR_LOOKS[3]);
    expect(decodeAvatar(today.slice(0, -3))).toEqual(AVATAR_LOOKS[3]);
    expect(decodeAvatar(today.slice(0, -1))).toBeNull();
  });

  it('opens each extra at the level the server asks for', () => {
    // The same milestones are checked in backend/tests/test_rewards.py.
    expect([1, 2, 3, 24].map((option) => optionLevel('sticker', option))).toEqual([1, 1, 4, 88]);
    expect([0, 1, 2, 12].map((option) => optionLevel('aura', option))).toEqual([1, 1, 9, 99]);
    expect([0, 23, 24, 35].map((option) => optionLevel('scene', option))).toEqual([1, 1, 8, 96]);
    expect([25, 35].map((option) => optionLevel('sticker', option))).toEqual([6, 94]);
    expect([12, 13, 24].map((option) => optionLevel('hat', option))).toEqual([1, 3, 91]);
    expect([6, 7].map((option) => optionLevel('glasses', option))).toEqual([1, 7]);
    expect([1, 2].map((option) => optionLevel('earrings', option))).toEqual([1, 15]);
    expect([optionLevel('aura', 13), optionLevel('garland', 12), optionLevel('place', 24)]).toEqual([5, 90, 96]);
    expect([0, 1, 24].map((option) => optionSteps('trophy', option))).toEqual([0, 3, 2400]);
    expect(AVATAR_LOOKS.map(avatarLevel)).toEqual(AVATAR_LOOKS.map(() => 1));
    expect(extraReward('sticker-24')).toEqual({ part: 'sticker', option: 24 });
    expect(extraReward('backdrop-12')).toEqual({ part: 'scene', option: 35 });
    expect(extraReward('hat-01')).toEqual({ part: 'hat', option: 13 });
    expect(extraReward('trophy-24')).toEqual({ part: 'trophy', option: 24 });
    expect(extraReward('frame-01')).toBeUndefined();
  });

  it('surprises only with what the learner can wear', () => {
    for (let step = 0; step < 80; step += 1) {
      const recipe = randomAvatar(() => (step * 0.61 + 0.7) % 1, 12);
      expect(avatarLevel(recipe)).toBeLessThanOrEqual(12);
    }
  });

  it('offers only looks that can be saved, all different', () => {
    const ids = AVATAR_LOOKS.map(encodeAvatar);
    expect(new Set(ids).size).toBe(AVATAR_LOOKS.length);
    ids.forEach((id, index) => expect(decodeAvatar(id)).toEqual(AVATAR_LOOKS[index]));
  });

  it('recolours skin and hair but leaves eyes, teeth and empty pixels alone', () => {
    const dark = { kind: 'skin', color: [78, 48, 34] } as const;
    expect(paint([214, 142, 98, 255], dark)[0]).toBeLessThan(110);
    expect(paint([250, 248, 244, 255], dark)).toEqual([250, 248, 244, 255]);
    expect(paint([214, 142, 98, 0], dark)).toEqual([214, 142, 98, 0]);
    const [red, green, blue] = paint([107, 107, 107, 255], { kind: 'hair', color: [32, 178, 164] });
    expect(green!).toBeGreaterThan(red! + 80);
    expect(blue!).toBeGreaterThan(red! + 80);
  });

  it('finds the picture of portraits and the first drawings, and of nothing else', () => {
    expect(new Set(AVATAR_PRESETS.map((preset) => preset.id)).size).toBe(AVATAR_PRESETS.length);
    for (const preset of AVATAR_PRESETS) expect(avatarSource(preset.id)).toBe(preset.imageUrl);
    expect(avatarSource('preset-amber')).toMatch(/\.webp$/);
    expect(avatarSource('someone-else')).toBeUndefined();
  });
});
