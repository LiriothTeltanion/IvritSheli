/**
 * Phrase of the day (issue #110, spec: docs/specs/phrase-of-the-day.md).
 *
 * Hand-curated everyday Hebrew sentences — deliberately not scraped news
 * headlines, whose reuse licence is unclear. Selection is deterministic
 * by local calendar day, the glossary always has exactly five entries,
 * and the last shown phrase can be cached locally for offline use.
 * No network, no tracking, no account data.
 */

export interface PhraseGlossaryEntry {
  he: string;
  en: string;
  es: string;
}

export interface PhraseOfTheDay {
  id: string;
  /** Short Hebrew sentence, rendered lang="he" dir="rtl". */
  hebrew: string;
  glossary: [PhraseGlossaryEntry, PhraseGlossaryEntry, PhraseGlossaryEntry, PhraseGlossaryEntry, PhraseGlossaryEntry];
  source: 'curated';
}

export const PHRASE_OF_THE_DAY_CACHE_KEY = 'ivrit-sheli:phrase-of-the-day';

export const CURATED_PHRASES: readonly PhraseOfTheDay[] = [
  {
    id: 'good-morning-city',
    hebrew: 'בוקר טוב, העיר מתעוררת לאט',
    source: 'curated',
    glossary: [
      { he: 'בוקר', en: 'morning', es: 'mañana' },
      { he: 'טוב', en: 'good', es: 'bueno' },
      { he: 'העיר', en: 'the city', es: 'la ciudad' },
      { he: 'מתעוררת', en: 'wakes up', es: 'se despierta' },
      { he: 'לאט', en: 'slowly', es: 'despacio' },
    ],
  },
  {
    id: 'rain-tomorrow',
    hebrew: 'מחר ירד גשם בצפון הארץ',
    source: 'curated',
    glossary: [
      { he: 'מחר', en: 'tomorrow', es: 'mañana' },
      { he: 'ירד', en: 'will fall', es: 'caerá' },
      { he: 'גשם', en: 'rain', es: 'lluvia' },
      { he: 'בצפון', en: 'in the north', es: 'en el norte' },
      { he: 'הארץ', en: 'the country', es: 'el país' },
    ],
  },
  {
    id: 'market-open',
    hebrew: 'השוק פתוח עד הערב',
    source: 'curated',
    glossary: [
      { he: 'השוק', en: 'the market', es: 'el mercado' },
      { he: 'פתוח', en: 'open', es: 'abierto' },
      { he: 'עד', en: 'until', es: 'hasta' },
      { he: 'הערב', en: 'the evening', es: 'la tarde' },
      { he: 'היום', en: 'today', es: 'hoy' },
    ],
  },
  {
    id: 'train-on-time',
    hebrew: 'הרכבת מגיעה בזמן לתחנה',
    source: 'curated',
    glossary: [
      { he: 'הרכבת', en: 'the train', es: 'el tren' },
      { he: 'מגיעה', en: 'arrives', es: 'llega' },
      { he: 'בזמן', en: 'on time', es: 'a tiempo' },
      { he: 'לתחנה', en: 'to the station', es: 'a la estación' },
      { he: 'הבאה', en: 'the next', es: 'la siguiente' },
    ],
  },
  {
    id: 'coffee-with-friend',
    hebrew: 'אני שותה קפה עם חבר טוב',
    source: 'curated',
    glossary: [
      { he: 'אני', en: 'I', es: 'yo' },
      { he: 'שותה', en: 'drink', es: 'bebo' },
      { he: 'קפה', en: 'coffee', es: 'café' },
      { he: 'עם', en: 'with', es: 'con' },
      { he: 'חבר', en: 'friend', es: 'amigo' },
    ],
  },
  {
    id: 'sea-calm',
    hebrew: 'הים שקט והשמש חמה היום',
    source: 'curated',
    glossary: [
      { he: 'הים', en: 'the sea', es: 'el mar' },
      { he: 'שקט', en: 'calm', es: 'tranquilo' },
      { he: 'והשמש', en: 'and the sun', es: 'y el sol' },
      { he: 'חמה', en: 'warm', es: 'cálido' },
      { he: 'היום', en: 'today', es: 'hoy' },
    ],
  },
  {
    id: 'learn-every-day',
    hebrew: 'לומדים עברית כל יום קצת',
    source: 'curated',
    glossary: [
      { he: 'לומדים', en: 'we learn', es: 'aprendemos' },
      { he: 'עברית', en: 'Hebrew', es: 'hebreo' },
      { he: 'כל', en: 'every', es: 'cada' },
      { he: 'יום', en: 'day', es: 'día' },
      { he: 'קצת', en: 'a little', es: 'un poco' },
    ],
  },
];

/** Deterministic phrase for a local calendar day; null when list is empty. */
export function phraseForDate(
  date: Date,
  phrases: readonly PhraseOfTheDay[] = CURATED_PHRASES,
): PhraseOfTheDay | null {
  if (phrases.length === 0) return null;
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  const index = ((dayNumber % phrases.length) + phrases.length) % phrases.length;
  return phrases[index] ?? null;
}

export function serializeCachedPhrase(phrase: PhraseOfTheDay): string {
  return JSON.stringify({ id: phrase.id });
}

/** Last cached phrase for offline mode; corrupt data is ignored. */
export function parseCachedPhrase(
  raw: string | null,
  phrases: readonly PhraseOfTheDay[] = CURATED_PHRASES,
): PhraseOfTheDay | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { id?: unknown };
    if (typeof parsed.id !== 'string') return null;
    return phrases.find((phrase) => phrase.id === parsed.id) ?? null;
  } catch {
    return null;
  }
}

export interface PhraseOfTheDaySelection {
  phrase: PhraseOfTheDay;
  /** True when the phrase came from the local cache instead of today's rotation. */
  fromCache: boolean;
}

/**
 * Pure offline-aware selector for the Today card.
 *
 * No storage, network or clock access happens here: the caller passes the
 * local date, the raw cached value and whether the device is offline, which
 * keeps every branch unit-testable. Offline, the last cached phrase wins so
 * the card never empties mid-journey; corrupt or stale cache data is ignored
 * and today's deterministic phrase is used instead. An empty curated list
 * yields null, and the card is omitted rather than showing a placeholder.
 */
export function selectPhraseOfTheDay({
  date,
  cachedRaw,
  offline,
  phrases = CURATED_PHRASES,
}: {
  date: Date;
  cachedRaw: string | null;
  offline: boolean;
  phrases?: readonly PhraseOfTheDay[];
}): PhraseOfTheDaySelection | null {
  const cached = parseCachedPhrase(cachedRaw, phrases);
  if (offline && cached) return { phrase: cached, fromCache: true };
  const today = phraseForDate(date, phrases);
  if (today) return { phrase: today, fromCache: false };
  return cached ? { phrase: cached, fromCache: true } : null;
}
