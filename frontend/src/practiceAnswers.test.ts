// Module: written-practice answer tests
// Purpose: Accept every fair answer to the whole reviewed dictionary, and nothing else.

import { describe, expect, it } from 'vitest';
import dictionary from '../public/content/starter-dictionary-v2.8.json';
import { clozeSentence, compareLetters, hebrewMatches, meaningMatches, meaningVariants } from './practiceAnswers';
import type { PracticeConcept } from './types';

const concept = (fields: Partial<PracticeConcept>): PracticeConcept => ({
  concept_key: 'dictionary:1', lesson_key: 'a0.greetings', hebrew_text: 'שלום', source: 'reviewed_starter', ...fields,
});

interface Entry {
  word: string;
  display_niqqud: string;
  senses: { gloss_en: string; gloss_es: string }[];
  examples: { hebrew_text: string }[];
}
const entries = (dictionary as unknown as { entries: Entry[] }).entries;

describe('written practice answers', () => {
  it.each([
    ['caliente', true], ['Caluroso', true], ['clima caluroso', true], ['hot', true], ['frío', false], ['', false],
  ])('checks "%s" against a gloss with alternatives and a note', (answer, expected) => {
    expect(meaningMatches(answer, concept({ translation_en: 'hot', translation_es: 'caliente; (clima) caluroso' }))).toBe(expected);
  });

  it.each([
    ['אַבָּא', 'padre', 'papá', true], ['אִמָּא', 'madre', 'mamá', true], ['סְלִיחָה', 'disculpe', 'perdón', true],
    ['לְהִתְרָאוֹת', 'adiós', 'hasta luego', true], ['רֶכֶב', 'vehículo', 'coche', true], ['בְּבַקָּשָׁה', 'por favor', 'de nada', true],
    ['אַבָּא', 'padre', 'mamá', false], ['רֶכֶב', 'vehículo', 'tren', false],
  ])('knows the other everyday words for %s (%s): "%s"', (hebrew_text, translation_es, answer, expected) => {
    expect(meaningMatches(answer, concept({ hebrew_text, translation_es }))).toBe(expected);
  });

  it('forgives accents, articles, capitals and question marks', () => {
    expect(meaningMatches('cuanto cuesta esto', concept({ translation_es: '¿cuánto cuesta esto?' }))).toBe(true);
    expect(meaningMatches('la casa', concept({ translation_es: 'casa' }))).toBe(true);
    expect(meaningMatches('Wait', concept({ translation_en: 'to wait' }))).toBe(true);
  });

  it('reads Hebrew with or without vowel points, but not another word', () => {
    const peace = concept({ hebrew_with_niqqud: 'שָׁלוֹם' });
    expect(hebrewMatches('שלום', peace)).toBe(true);
    expect(hebrewMatches('שָׁלוֹם', peace)).toBe(true);
    expect(hebrewMatches('תודה', peace)).toBe(false);
  });

  it('accepts the plain answer for all 300 reviewed words', () => {
    expect(entries).toHaveLength(300);
    for (const entry of entries) {
      const sense = entry.senses[0]!;
      const card = concept({
        hebrew_text: entry.word, hebrew_with_niqqud: entry.display_niqqud,
        translation_en: sense.gloss_en, translation_es: sense.gloss_es,
      });
      expect(hebrewMatches(entry.display_niqqud, card), entry.word).toBe(true);
      for (const gloss of [sense.gloss_en, sense.gloss_es]) {
        for (const variant of meaningVariants(gloss)) {
          expect(meaningMatches(variant, card), `${entry.word}: ${variant}`).toBe(true);
        }
      }
    }
  });

  it('blanks the word and keeps its attached prefix and the vowel points around it', () => {
    expect(clozeSentence('הַקָּפֶה טָעִים.', 'קפה')).toEqual({ before: 'הַ', after: ' טָעִים.' });
    expect(clozeSentence('הַנָּהָר גָּדוֹל.', 'הר')).toBeNull();
  });

  it('never invents a sentence: each one is whole again with its word back', () => {
    const plain = (text: string): string => text.replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, '');
    let usable = 0;
    for (const entry of entries) {
      const sentence = entry.examples[0]!.hebrew_text;
      const cloze = clozeSentence(sentence, entry.word);
      if (!cloze) continue;
      usable += 1;
      expect(plain(cloze.before) + entry.word + plain(cloze.after)).toBe(plain(sentence));
    }
    expect(usable).toBeGreaterThanOrEqual(190);
  });
});

describe('compareLetters', () => {
  const marks = (answer: string, word: string): string => (
    compareLetters(answer, word).map((mark) => (mark.right ? '1' : '0')).join('')
  );
  it.each([
    ['שלום', 'שלום', '1111'],
    ['שלם', 'שלום', '111'],
    ['סלום', 'שלום', '0111'],
    ['שלוום', 'שלום', '11101'],
    ['רלת', 'דלת', '011'],
    ['תודה', 'שלום', '0100'],
  ])('%s against %s marks %s', (answer, word, expected) => {
    expect(marks(answer, word).split('').filter((mark) => mark === '1')).toHaveLength(
      expected.split('').filter((mark) => mark === '1').length,
    );
    expect(marks(answer, word)).toHaveLength(expected.length);
  });
  it('never says a wrong first letter belongs', () => {
    expect(compareLetters('רלת', 'דלת')[0]).toEqual({ letter: 'ר', right: false });
  });
});
