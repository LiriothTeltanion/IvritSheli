import { describe, expect, it } from 'vitest';
import { paintedScene } from './paintedWords';
import { pictureKey, WORD_PICTURES } from './wordPictures';

const STARTER = Object.values(import.meta.glob('../../public/content/starter-dictionary-v2.8.json', {
  query: '?raw', import: 'default', eager: true,
}) as Record<string, string>)[0]!;

describe('word pictures', () => {
  it('names the reviewed picture of every starter word', () => {
    const starter = JSON.parse(STARTER) as {
      entries: Array<{ normalized_word: string; senses: Array<{ visual?: { key: string } | null }> }>;
    };
    for (const entry of starter.entries) {
      const keys = starter.entries
        .filter((other) => other.normalized_word === entry.normalized_word)
        .flatMap((other) => other.senses.map((sense) => sense.visual?.key));
      expect(keys, entry.normalized_word).toContain(WORD_PICTURES[entry.normalized_word]);
    }
  });

  it('points only at painted scenes and reads a word with or without niqqud', () => {
    for (const key of Object.values(WORD_PICTURES)) expect(paintedScene(key), key).toBeDefined();
    expect(pictureKey('שָׁלוֹם')).toBe('greetings.hello');
    expect(pictureKey('לא מילה')).toBeUndefined();
  });
});
