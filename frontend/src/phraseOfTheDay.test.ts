import { describe, expect, it } from 'vitest';
import {
  CURATED_PHRASES,
  parseCachedPhrase,
  phraseForDate,
  selectPhraseOfTheDay,
  serializeCachedPhrase,
} from './phraseOfTheDay';

describe('phrase of the day', () => {
  it('selects deterministically for a given date', () => {
    const date = new Date(2026, 11, 18);
    expect(phraseForDate(date)?.id).toBe(phraseForDate(date)?.id);
    expect(phraseForDate(date)).not.toBeNull();
  });

  it('rotates across four weeks without repeating a phrase', () => {
    const ids = new Set(
      Array.from({ length: 28 }, (_, i) => phraseForDate(new Date(2026, 11, 18 + i))?.id),
    );
    expect(CURATED_PHRASES).toHaveLength(28);
    expect(ids.size).toBe(28);
    expect(new Set(CURATED_PHRASES.map((phrase) => phrase.id)).size).toBe(28);
  });

  it('every curated phrase has exactly five glossary entries with EN and ES', () => {
    for (const phrase of CURATED_PHRASES) {
      expect(phrase.glossary).toHaveLength(5);
      for (const entry of phrase.glossary) {
        expect(entry.he.length).toBeGreaterThan(0);
        expect(entry.en.length).toBeGreaterThan(0);
        expect(entry.es.length).toBeGreaterThan(0);
      }
    }
  });

  it('every sentence is non-empty Hebrew', () => {
    for (const phrase of CURATED_PHRASES) {
      expect(phrase.hebrew).toMatch(/[֐-׿]/);
    }
  });

  it('offline cache round-trips and rejects corrupt data', () => {
    const phrase = CURATED_PHRASES[0];
    expect(phrase).toBeDefined();
    if (!phrase) return;
    expect(parseCachedPhrase(serializeCachedPhrase(phrase))?.id).toBe(phrase.id);
    expect(parseCachedPhrase('not json')).toBeNull();
    expect(parseCachedPhrase('{"id":"missing"}')).toBeNull();
    expect(parseCachedPhrase(null)).toBeNull();
  });

  it('empty list yields no phrase instead of a placeholder', () => {
    expect(phraseForDate(new Date(2026, 11, 18), [])).toBeNull();
  });

  it('selector prefers today online and the cached phrase offline', () => {
    const date = new Date(2027, 0, 1);
    const today = phraseForDate(date)!;
    const cached = CURATED_PHRASES.find((phrase) => phrase.id !== today.id)!;
    const cachedRaw = serializeCachedPhrase(cached);

    expect(selectPhraseOfTheDay({ date, cachedRaw, offline: false }))
      .toEqual({ phrase: today, fromCache: false });
    expect(selectPhraseOfTheDay({ date, cachedRaw, offline: true }))
      .toEqual({ phrase: cached, fromCache: true });
  });

  it('selector ignores corrupt or stale cache data', () => {
    const date = new Date(2027, 0, 1);
    const today = phraseForDate(date)!;

    for (const cachedRaw of ['not json', '{"id":"missing"}', null]) {
      expect(selectPhraseOfTheDay({ date, cachedRaw, offline: true }))
        .toEqual({ phrase: today, fromCache: false });
    }
  });

  it('selector yields null for an empty list, cache included', () => {
    const cachedRaw = serializeCachedPhrase(CURATED_PHRASES[0]!);
    expect(selectPhraseOfTheDay({
      date: new Date(2027, 0, 1),
      cachedRaw,
      offline: true,
      phrases: [],
    })).toBeNull();
  });
});
