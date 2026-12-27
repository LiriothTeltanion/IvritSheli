// Module: dictionary themes test
// Purpose: Every theme of the starter dictionary can be browsed, and has a name in the three languages.

import { describe, expect, it } from 'vitest';
import dictionary from '../public/content/starter-dictionary-v2.8.json';
import { STARTER_CATEGORIES } from './dictionaryThemes';
import { codeLabels } from './locales/codeLabels';

describe('dictionary themes', () => {
  it('offers every theme of the starter dictionary once', () => {
    expect([...STARTER_CATEGORIES].sort()).toEqual([...new Set(dictionary.entries.map((entry) => entry.category))].sort());
  });

  it.each(['en', 'es', 'he'] as const)('names every theme differently in %s', (locale) => {
    const names = STARTER_CATEGORIES.map((theme) => codeLabels[locale][theme]!);
    expect(new Set(names).size).toBe(names.length);
    if (locale === 'he') for (const name of names) expect(name).toMatch(/[\u05D0-\u05EA]/);
  });
});
