import { describe, expect, it } from 'vitest';
import {
  CURATED_PHRASES,
  parseCachedPhrase,
  phraseForDate,
  serializeCachedPhrase,
} from './phraseOfTheDay';

describe('phrase of the day', () => {
  it('selects deterministically for a given date', () => {
    const date = new Date(2026, 11, 18);
    expect(phraseForDate(date)?.id).toBe(phraseForDate(date)?.id);
    expect(phraseForDate(date)).not.toBeNull();
  });

  it('rotates across days', () => {
    const ids = new Set(
      Array.from({ length: 7 }, (_, i) => phraseForDate(new Date(2026, 11, 18 + i))?.id),
    );
    expect(ids.size).toBeGreaterThan(1);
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
});
