// Module: landing words test
// Purpose: Keep the public landing in step with the reviewed dictionary entries it borrows.

import { describe, expect, it } from 'vitest';
import dictionary from '../public/content/starter-dictionary-v2.8.json';
import { HERO_SITUATIONS, SHOWCASE_WORDS } from './landingWords';

const entries = new Map(dictionary.entries.map((entry) => [entry.visual.key, entry]));
/** Vocalized spelling may drop a vowel letter, so compare what is left without points, yod and vav. */
const skeleton = (text: string): string => text.replace(/[\u0591-\u05C7יו]/g, '');

describe('landing words', () => {
  it.each(SHOWCASE_WORDS.map((word) => [word.visual.key, word] as const))(
    'shows %s with its reviewed word, meaning and picture',
    (key, word) => {
      const entry = entries.get(key)!;
      expect(skeleton(word.hebrew)).toBe(skeleton(entry.word));
      expect(word.hebrew).toMatch(/[\u05B0-\u05BC]/);
      expect(word.transliteration).toBe(entry.romanization);
      expect(word.meaning.en).toBe(entry.senses[0]!.gloss_en);
      expect(word.meaning.es).toBe(entry.senses[0]!.gloss_es);
      expect(word.visual.alt).toEqual(entry.visual.alt);
    },
  );

  it('describes each situation picture exactly as the dictionary does', () => {
    for (const { visual } of HERO_SITUATIONS) {
      if (visual) expect(visual.alt).toEqual(entries.get(visual.key)!.visual.alt);
    }
  });
});
