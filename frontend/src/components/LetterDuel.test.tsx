// Module: look-alike letter duel tests
// Purpose: Every pair is reachable, a mistake teaches and returns, and all three languages work.

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n';
import type { AlphabetUnit } from '../types';
import { duelPairs, LetterDuel } from './LetterDuel';

function unit(key: string, letter: string, confusions: string[]): AlphabetUnit {
  return {
    key,
    letter,
    name: { en: key, es: `${key}-es`, he: `${letter}׳` },
    name_niqqud: letter,
    tts_text: letter,
    visual_confusions: confusions,
    sound_confusions: [],
  } as unknown as AlphabetUnit;
}
const units = [unit('dalet', 'ד', ['resh']), unit('resh', 'ר', ['dalet']), unit('he', 'ה', ['het']), unit('het', 'ח', ['he'])];

function show(onSpeak = vi.fn()): void {
  render(<I18nProvider><LetterDuel units={units} selectedKey="he" onSpeak={onSpeak} /></I18nProvider>);
}
async function choose(right: boolean): Promise<void> {
  const name = /Which one is (\w+)\?/.exec(document.querySelector('.letter-duel__question')!.textContent!)![1]!;
  const letter = units.find((item) => item.key === name)!.letter;
  const options = [...document.querySelectorAll<HTMLButtonElement>('.letter-duel__options button')];
  await userEvent.click(options.find((option) => (option.textContent === letter) === right)!);
}

describe('LetterDuel', () => {
  beforeEach(() => window.localStorage.setItem('ivrit-sheli-locale', 'en'));

  it('asks each pair once and opens with the letter on screen', () => {
    const pairs = duelPairs(units, 'he').map((pair) => [pair.target.key, pair.rival.key]);
    expect(pairs).toEqual([['he', 'het'], ['dalet', 'resh']]);
  });

  it('names both letters after a mistake and brings the pair back', async () => {
    show();
    await userEvent.click(screen.getByRole('button', { name: 'Start the duel' }));
    await choose(false);
    expect(screen.getByRole('status')).toHaveTextContent(/That one is \w+\. \w+ looks like this/);
    await userEvent.click(screen.getByRole('button', { name: 'Next pair' }));
    await choose(true);
    await userEvent.click(screen.getByRole('button', { name: 'Next pair' }));
    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    await choose(true);
    await userEvent.click(screen.getByRole('button', { name: 'Next pair' }));
    const done = screen.getByRole('status');
    expect(done).toHaveTextContent('1 of 2 on the first try');
    expect(within(done).getByText(/[הח] · [הח]/)).toBeInTheDocument();
  });

  it('lets the learner hear the letter that is asked for', async () => {
    const onSpeak = vi.fn();
    show(onSpeak);
    await userEvent.click(screen.getByRole('button', { name: 'Start the duel' }));
    await userEvent.click(screen.getByRole('button', { name: 'Hear the letter' }));
    expect(['ה', 'ח']).toContain(onSpeak.mock.calls[0]![0]);
  });

  it.each([['es', 'Letras que se parecen'], ['he', 'אותיות דומות']])('speaks %s', async (locale, title) => {
    window.localStorage.setItem('ivrit-sheli-locale', locale);
    show();
    // The Spanish and Hebrew catalogues load on demand.
    await waitFor(() => expect(screen.getByRole('heading', { name: title })).toBeInTheDocument());
  });
});
