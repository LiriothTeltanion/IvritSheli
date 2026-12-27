// Purpose: Every style has its own name in each language, its colours can be read, and a celebration always ends.

import { describe, expect, it } from 'vitest';
import { deepColour, levelMedal, nameStyle, party, profileEmblem, STYLE_KINDS, STYLE_TOTALS, styleName, type StyleKind } from './profileStyles';
import { PAINTED_WORD_KEYS } from './visuals/paintedWords';
import { PARTY_SECONDS, partyPiece } from './visuals/partyMotion';

const ids = (kind: StyleKind): string[] => Array.from({ length: STYLE_TOTALS[kind] }, (_, index) => `${kind}-${String(index + 1).padStart(2, '0')}`);
const channels = (colour: string): number[] => [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16));
const light = (rgb: number[]): number => rgb.map((value) => value / 255).map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
  .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index]!, 0);
const contrast = (one: number[], two: number[]): number => {
  const [high, low] = [light(one), light(two)].sort((a, b) => b - a);
  return (high! + .05) / (low! + .05);
};

describe('profile styles', () => {
  it('has a hundred styles, each named once in every language', () => {
    expect(STYLE_TOTALS).toEqual({ emblem: 30, name: 24, medal: 24, party: 22 });
    for (const kind of STYLE_KINDS) {
      for (const locale of ['en', 'es', 'he'] as const) {
        const names = ids(kind).map((id) => styleName(id, locale));
        expect(names.every(Boolean)).toBe(true);
        expect(new Set(names).size).toBe(STYLE_TOTALS[kind]);
      }
      expect(styleName(`${kind}-99`, 'en')).toBe('');
    }
  });

  it('gives every emblem its own painting, sound and meaning', () => {
    const emblems = ids('emblem').map((id) => profileEmblem(id)!);
    expect(new Set(emblems.map((emblem) => emblem.picture)).size).toBe(30);
    for (const emblem of emblems) {
      expect(PAINTED_WORD_KEYS).toContain(emblem.picture);
      expect(emblem.hebrew).toMatch(/^[\u05d0-\u05ea]+$/);
      expect(emblem.romanization && emblem.meaning.en && emblem.meaning.es && emblem.meaning.he).toBeTruthy();
    }
  });

  it('keeps every name colour readable on both themes', () => {
    for (const id of ids('name')) {
      for (const stop of nameStyle(id)!.stops) {
        expect(contrast(channels(stop), channels('#14233f'))).toBeGreaterThan(4.5);
        expect(contrast(channels(deepColour(stop)), [255, 255, 255])).toBeGreaterThan(4.5);
      }
    }
  });

  it('draws each medal once', () => {
    expect(new Set(ids('medal').map((id) => { const medal = levelMedal(id)!; return `${medal.shape} ${medal.material}`; })).size).toBe(24);
  });

  it('ends every celebration by itself', () => {
    for (const id of ids('party')) {
      const design = party(id)!;
      const at = (time: number) => Array.from({ length: 40 }, (_, piece) => partyPiece(design, piece, time, 1200, 800));
      expect(at(1.75).some((piece) => piece.alpha > .3 && piece.x > 0 && piece.x < 1200 && piece.y > 0 && piece.y < 800)).toBe(true);
      expect(Math.max(...at(PARTY_SECONDS).map((piece) => piece.alpha))).toBeLessThan(.25);
      for (const piece of at(1)) expect(Object.values(piece).every(Number.isFinite)).toBe(true);
    }
  });
});
