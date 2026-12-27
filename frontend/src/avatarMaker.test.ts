import { describe, expect, it } from 'vitest';
import { AVATAR_PARTS, decodeAvatar, drawAvatar, encodeAvatar, randomAvatar } from './avatarMaker';
import { AVATAR_PRESETS, avatarSource } from './profileAvatarPresets';

describe('avatar maker', () => {
  it('keeps a recipe through its saved id, within what the profile field accepts', () => {
    for (let step = 0; step < 60; step += 1) {
      const recipe = randomAvatar(() => (step * 0.37 + 0.011) % 1);
      const id = encodeAvatar(recipe);
      expect(id).toMatch(/^[a-z0-9-]{1,64}$/);
      expect(decodeAvatar(id)).toEqual(recipe);
    }
  });

  it('refuses ids that are not complete, drawable recipes', () => {
    const zeros = '0'.repeat(AVATAR_PARTS.length);
    expect(decodeAvatar(`make-${zeros}`)).not.toBeNull();
    for (const id of ['', undefined, 'art-people-01', `make-${zeros}0`, `make-${zeros.slice(1)}`, `make-z${zeros.slice(1)}`, `make--${zeros.slice(1)}`]) {
      expect(decodeAvatar(id), String(id)).toBeNull();
    }
  });

  it('draws every option as well-formed SVG', () => {
    const plain = decodeAvatar(`make-${'0'.repeat(AVATAR_PARTS.length)}`)!;
    for (const [part, options] of AVATAR_PARTS) {
      for (let index = 0; index < options; index += 1) {
        const svg = drawAvatar({ ...plain, [part]: index });
        const parsed = new DOMParser().parseFromString(svg, 'image/svg+xml');
        expect(parsed.querySelector('parsererror'), `${part} ${index}`).toBeNull();
        expect(svg).not.toMatch(/undefined|NaN/);
      }
    }
  });

  it('greets once and leaves the option tiles still', () => {
    const recipe = randomAvatar(() => 0.4);
    expect(drawAvatar(recipe)).toContain('prefers-reduced-motion');
    expect(drawAvatar(recipe)).not.toContain('infinite');
    expect(drawAvatar(recipe, true)).not.toContain('animation');
  });

  it('finds the picture of portraits, recipes and the first drawings, and of nothing else', () => {
    expect(new Set(AVATAR_PRESETS.map((preset) => preset.id)).size).toBe(AVATAR_PRESETS.length);
    for (const preset of AVATAR_PRESETS) expect(avatarSource(preset.id)).toBe(preset.imageUrl);
    expect(avatarSource('preset-amber')).toMatch(/\.webp$/);
    expect(avatarSource(encodeAvatar(randomAvatar(() => 0.2)))).toMatch(/^data:image\/svg\+xml,/);
    expect(avatarSource('someone-else')).toBeUndefined();
  });
});
