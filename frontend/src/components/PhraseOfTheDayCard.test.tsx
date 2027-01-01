import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nProvider } from '../i18n';
import {
  CURATED_PHRASES,
  PHRASE_OF_THE_DAY_CACHE_KEY,
  phraseForDate,
  serializeCachedPhrase,
} from '../phraseOfTheDay';
import { PhraseOfTheDayCard } from './PhraseOfTheDayCard';

const DATE = new Date(2027, 0, 1);
const today = phraseForDate(DATE)!;
const other = CURATED_PHRASES.find((phrase) => phrase.id !== today.id)!;

function show(locale: 'en' | 'es' | 'he', props: {
  offline?: boolean;
  cachedRaw?: string | null;
} = {}): void {
  window.localStorage.setItem('ivrit-sheli-locale', locale);
  render(
    <I18nProvider>
      <PhraseOfTheDayCard date={DATE} cachedRaw={null} offline={false} {...props} />
    </I18nProvider>,
  );
}

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe('PhraseOfTheDayCard', () => {
  it.each([
    ['en', 'Phrase of the day', 'Five words to keep'],
    ['es', 'Frase del día', 'Cinco palabras para guardar'],
    ['he', 'משפט היום', 'חמש מילים לשמור'],
  ] as const)('renders today\'s phrase RTL with a five-word glossary in %s', (locale, title, glossary) => {
    show(locale);

    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: glossary })).toBeInTheDocument();

    const sentence = screen.getByText(today.hebrew);
    expect(sentence).toHaveAttribute('lang', 'he');
    expect(sentence).toHaveAttribute('dir', 'rtl');

    const entries = screen.getAllByRole('listitem');
    expect(entries).toHaveLength(5);
    entries.forEach((entry, index) => {
      const expected = today.glossary[index]!;
      const hebrew = within(entry).getByText(expected.he);
      expect(hebrew).toHaveAttribute('lang', 'he');
      expect(hebrew).toHaveAttribute('dir', 'rtl');
      if (locale === 'he') {
        // Hebrew interface still gets both glossary languages, each labelled.
        expect(within(entry).getByText(expected.en)).toHaveAttribute('lang', 'en');
        expect(within(entry).getByText(expected.es)).toHaveAttribute('lang', 'es');
      } else {
        expect(within(entry).getByText(expected[locale])).toHaveAttribute('lang', locale);
      }
    });
  });

  it('speaks the Hebrew phrase with the device voice', async () => {
    class UtteranceStub {
      readonly text: string;
      lang = '';
      rate = 1;
      pitch = 1;
      voice: SpeechSynthesisVoice | null = null;
      constructor(text: string) { this.text = text; }
    }
    const speak = vi.fn();
    const cancel = vi.fn();
    vi.stubGlobal('speechSynthesis', { speak, cancel, getVoices: () => [] });
    vi.stubGlobal('SpeechSynthesisUtterance', UtteranceStub);
    show('es');

    await userEvent.setup().click(
      screen.getByRole('button', { name: `Escuchar la frase: ${today.hebrew}` }),
    );

    expect(cancel).toHaveBeenCalledTimes(1);
    const spoken = speak.mock.calls[0]?.[0] as UtteranceStub;
    expect(spoken.text).toBe(today.hebrew);
    expect(spoken.lang).toBe('he-IL');
  });

  it('says plainly when Hebrew playback is unavailable', async () => {
    vi.stubGlobal('speechSynthesis', undefined);
    show('en');

    await userEvent.setup().click(
      screen.getByRole('button', { name: `Hear the phrase: ${today.hebrew}` }),
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      'Hebrew playback is not available in this browser.',
    );
  });

  it('caches the shown phrase on this device for offline use', () => {
    show('en');
    expect(window.localStorage.getItem(PHRASE_OF_THE_DAY_CACHE_KEY))
      .toBe(serializeCachedPhrase(today));
  });

  it('shows the last cached phrase offline instead of an empty card', () => {
    show('en', { offline: true, cachedRaw: serializeCachedPhrase(other) });

    expect(screen.getByText(other.hebrew)).toBeInTheDocument();
    expect(screen.queryByText(today.hebrew)).not.toBeInTheDocument();
    expect(screen.getByText('Saved on this device, works offline')).toBeInTheDocument();
  });

  it('ignores a corrupt cache and falls back to today\'s phrase', () => {
    show('es', { offline: true, cachedRaw: 'not json' });

    expect(screen.getByText(today.hebrew)).toBeInTheDocument();
    expect(screen.queryByText('Guardada en este dispositivo, funciona sin conexión'))
      .not.toBeInTheDocument();
  });
});
