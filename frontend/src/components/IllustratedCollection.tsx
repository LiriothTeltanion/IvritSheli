import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import type { DictionaryVisual } from '../types';
import { usePrefersReducedMotion } from '../usePrefersReducedMotion';
import { SCENE_PLAYBACK_COPY } from '../visuals/livingScenePilot';
import { HOUSEHOLD_KEYS } from './semantic-scenes/atelier/householdKeys';
import { DictionaryVisualCue } from './DictionaryVisualCue';
import './illustrated-collection.css';

// Public, read-only lesson. Only the same reviewed sample words shipped with
// the app are requested. The private art workbench has a separate entry point.
const KEYS = [
  'nature.bird',
  'transport.bicycle',
  'weather.umbrella',
  'nature.flower',
  'places.sea',
  'transport.train',
  'food.tea',
  'food.apple',
  'nature.cat',
  'food.coffee',
  'weather.summer',
  'weather.rain',
  'food.milk',
  'weather.sun',
] as const;
const SECOND_VOLUME = [
  'nature.dog',
  'nature.desert',
  'food.egg',
  'nature.stream',
  'home.key',
  'nature.mountain',
  'nature.tree',
  'weather.wind',
  'food.cheese',
  'nature.forest',
  'weather.cloud',
  'nature.field',
] as const;

type Word = {
  word: string;
  romanization: string;
  visual: DictionaryVisual;
  senses: Array<{ gloss_en: string; gloss_es: string }>;
  examples: Array<{ hebrew_text: string; translation_en: string; translation_es: string }>;
};

const copy = {
  en: {
    heading: '14 words in motion',
    next: '12 more words · Nature and daily life',
    domestic: 'At home and at work',
    previous: 'Back to the first 14 words',
    tip: 'Scroll to watch each scene. Tap it or press Enter for a different movement.',
    language: 'Language',
    dark: 'Dark theme',
    light: 'Light theme',
    home: 'Open Ivrit Sheli',
    loading: 'Loading the illustrations…',
    error: 'The word collection could not be loaded.',
    retry: 'Try again',
    example: 'Example',
  },
  es: {
    heading: '14 palabras en movimiento',
    next: '12 palabras más · Naturaleza y vida diaria',
    domestic: 'En casa y en el trabajo',
    previous: 'Volver a las primeras 14 palabras',
    tip: 'Desliza para ver cómo entra cada escena. Tócala o pulsa Intro para ver otro gesto.',
    language: 'Idioma',
    dark: 'Tema oscuro',
    light: 'Tema claro',
    home: 'Abrir Ivrit Sheli',
    loading: 'Cargando las ilustraciones…',
    error: 'No se pudieron cargar las palabras.',
    retry: 'Reintentar',
    example: 'Ejemplo',
  },
  he: {
    heading: '14 מילים בתנועה',
    next: 'עוד 12 מילים · טבע וחיי היומיום',
    domestic: 'בבית ובעבודה',
    previous: 'חזרה ל־14 המילים הראשונות',
    tip: 'בגלילה כל איור מתעורר לחיים. נגיעה באיור או לחיצה על מקש אנטר מפעילה תנועה אחרת.',
    language: 'שפה',
    dark: 'מצב כהה',
    light: 'מצב בהיר',
    home: 'לפתיחת עברית שלי',
    loading: 'האיורים נטענים…',
    error: 'לא ניתן לטעון את המילים.',
    retry: 'ניסיון נוסף',
    example: 'דוגמה',
  },
};

function readWords(data: unknown, volume: string): Word[] {
  if (!data || typeof data !== 'object' || !('entries' in data) || !Array.isArray(data.entries))
    throw Error('Missing sample words');
  const entries: unknown[] = data.entries;
  return (volume === '3' ? HOUSEHOLD_KEYS : volume === '2' ? SECOND_VOLUME : KEYS).map((key) => {
    const word = entries.find((entry): entry is Word => {
      if (!entry || typeof entry !== 'object') return false;
      const item = entry as Partial<Word>;
      return (
        item.visual?.key === key &&
        typeof item.word === 'string' &&
        typeof item.romanization === 'string' &&
        ['es', 'en', 'he'].every(
          (lang) => typeof item.visual?.alt?.[lang as keyof DictionaryVisual['alt']] === 'string',
        ) &&
        typeof item.senses?.[0]?.gloss_en === 'string' &&
        typeof item.senses[0].gloss_es === 'string' &&
        typeof item.examples?.[0]?.hebrew_text === 'string' &&
        typeof item.examples[0].translation_es === 'string' &&
        typeof item.examples[0].translation_en === 'string'
      );
    });
    if (!word) throw Error('Missing sample illustration');
    return word;
  });
}

export default function IllustratedCollection() {
  const { locale } = useI18n();
  const text = copy[locale];
  // Keep direct links to the original lesson stable, including on language changes.
  const selected = new URLSearchParams(window.location.search).get('volume');
  const volume = selected === '3' || selected === '2' ? selected : '1';
  const drawn = new URLSearchParams(window.location.search).get('art') === 'drawn';
  const art = drawn ? '&art=drawn' : '';
  const chapter = (volume === '1' ? '' : '&volume=' + volume) + art;
  const still = usePrefersReducedMotion();
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  );
  const [words, setWords] = useState<Word[]>([]);
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const previous = document.documentElement.dataset.theme;
    document.documentElement.dataset.theme = theme;
    return () => {
      if (previous) document.documentElement.dataset.theme = previous;
      else delete document.documentElement.dataset.theme;
    };
  }, [theme]);

  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    void fetch('/content/starter-dictionary-v2.8.json', { signal: controller.signal, credentials: 'omit' })
      .then(async (response) => {
        if (!response.ok) throw Error('Unable to load sample words');
        const words = readWords(await response.json(), volume);
        if (!controller.signal.aborted) setWords(words);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [attempt, volume]);

  return (
    <main className="word-collection" lang={locale} dir={locale === 'he' ? 'rtl' : 'ltr'}>
      <header>
        <a href={`/?lang=${locale}`} aria-label={text.home}>
          <svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true" fill="none">
            <path
              d="M18 29V12C13 8 8 7 3 7V24Q11 24 18 29ZM18 29Q25 24 33 24V7Q24 7 18 12M7 12Q12 13 14 15M7 17Q12 18 14 20M23 14L29 11V17L23 20Z"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
          <bdi>Ivrit Sheli</bdi>
        </a>
        <nav aria-label={text.language} dir="ltr">
          {(['en', 'es', 'he'] as const).map((lang) => (
            <a
              key={lang}
              aria-current={lang === locale ? 'page' : undefined}
              href={`/?collection=illustrated&lang=${lang}${chapter}`}
              hrefLang={lang}
              lang={lang}
              aria-label={{ es: 'Español', he: 'עברית', en: 'English' }[lang]}
            >
              {lang.toUpperCase()}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="collection-theme"
          aria-label={theme === 'dark' ? text.light : text.dark}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <svg aria-hidden="true" fill="none" width="23" height="23" viewBox="0 0 24 24">
            <path
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              d={
                theme === 'dark'
                  ? 'M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5'
                  : 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z'
              }
            />
          </svg>
        </button>
      </header>
      <div className="collection-chapter">
        <h1>
          {volume === '3'
            ? text.domestic
            : volume === '2'
              ? text.heading.replace('14', String(SECOND_VOLUME.length))
              : text.heading}
        </h1>
        <a href={`/?collection=illustrated&lang=${locale}${volume !== '1' ? '' : '&volume=2'}${art}`}>
          {volume !== '1' ? text.previous : text.next}
        </a>
      </div>
      <p>{still ? SCENE_PLAYBACK_COPY[locale].still : text.tip}</p>
      <div className="collection-shelf">
        <a href={`/?collection=illustrated&lang=${locale}&volume=${volume === '3' ? '2' : '3'}${art}`}>
          {volume === '3' ? text.next : text.domestic}
        </a>
      </div>
      {error ? (
        <div role="alert">
          {text.error}{' '}
          <button type="button" onClick={() => retry((value) => value + 1)}>
            {text.retry}
          </button>
        </div>
      ) : words.length === 0 ? (
        <p role="status">{text.loading}</p>
      ) : (
        <div className="collection-grid">
          {words.map(({ word, visual, senses, romanization, examples }) => {
            const sense = senses[0]!;
            const example = examples[0]!;
            return (
              <article key={visual.key}>
                <div className="collection-word">
                  <h2 dir="rtl" lang="he">
                    {word}
                  </h2>
                  <span>
                    {locale === 'he' ? null : locale === 'es' ? sense.gloss_es : sense.gloss_en}{' '}
                    <bdi dir="ltr">{romanization}</bdi>
                  </span>
                </div>
                {/* The hand-drawn scroll and keyboard gestures stay one link away: ?art=drawn */}
                <DictionaryVisualCue visual={visual} locale={locale} size="card" drawn={drawn} />
                <details>
                  <summary>{text.example}</summary>
                  <p dir="rtl" lang="he">
                    {example.hebrew_text}
                  </p>
                  {locale !== 'he' && (
                    <p>{locale === 'es' ? example.translation_es : example.translation_en}</p>
                  )}
                </details>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
