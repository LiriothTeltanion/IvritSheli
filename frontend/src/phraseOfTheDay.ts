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

  {
    id: 'sun-rises-early',
    hebrew: 'השמש זורחת מוקדם בבוקר היום',
    source: 'curated',
    glossary: [
      { he: 'השמש', en: 'the sun', es: 'el sol' },
      { he: 'זורחת', en: 'rises', es: 'sale' },
      { he: 'מוקדם', en: 'early', es: 'temprano' },
      { he: 'בבוקר', en: 'in the morning', es: 'por la mañana' },
      { he: 'היום', en: 'today', es: 'hoy' },
    ],
  },
  {
    id: 'children-in-park',
    hebrew: 'הילדים משחקים בגן אחר הצהריים',
    source: 'curated',
    glossary: [
      { he: 'הילדים', en: 'the children', es: 'los niños' },
      { he: 'משחקים', en: 'play', es: 'juegan' },
      { he: 'בגן', en: 'in the park', es: 'en el parque' },
      { he: 'אחר', en: 'after', es: 'después de' },
      { he: 'הצהריים', en: 'noon', es: 'el mediodía' },
    ],
  },
  {
    id: 'bus-in-five-minutes',
    hebrew: 'האוטובוס מגיע בעוד חמש דקות',
    source: 'curated',
    glossary: [
      { he: 'האוטובוס', en: 'the bus', es: 'el autobús' },
      { he: 'מגיע', en: 'arrives', es: 'llega' },
      { he: 'בעוד', en: 'in', es: 'dentro de' },
      { he: 'חמש', en: 'five', es: 'cinco' },
      { he: 'דקות', en: 'minutes', es: 'minutos' },
    ],
  },
  {
    id: 'bread-and-milk',
    hebrew: 'אני קונה לחם וחלב במכולת',
    source: 'curated',
    glossary: [
      { he: 'אני', en: 'I', es: 'yo' },
      { he: 'קונה', en: 'buy', es: 'compro' },
      { he: 'לחם', en: 'bread', es: 'pan' },
      { he: 'וחלב', en: 'and milk', es: 'y leche' },
      { he: 'במכולת', en: 'at the grocery store', es: 'en la tienda' },
    ],
  },
  {
    id: 'cold-water',
    hebrew: 'המים קרים מאוד היום בבוקר',
    source: 'curated',
    glossary: [
      { he: 'המים', en: 'the water', es: 'el agua' },
      { he: 'קרים', en: 'cold', es: 'fría' },
      { he: 'מאוד', en: 'very', es: 'muy' },
      { he: 'היום', en: 'today', es: 'hoy' },
      { he: 'בבוקר', en: 'in the morning', es: 'por la mañana' },
    ],
  },
  {
    id: 'walk-to-sea',
    hebrew: 'אנחנו הולכים לים בשבת בבוקר',
    source: 'curated',
    glossary: [
      { he: 'אנחנו', en: 'we', es: 'nosotros' },
      { he: 'הולכים', en: 'walk', es: 'vamos caminando' },
      { he: 'לים', en: 'to the sea', es: 'al mar' },
      { he: 'בשבת', en: 'on Saturday', es: 'el sábado' },
      { he: 'בבוקר', en: 'in the morning', es: 'por la mañana' },
    ],
  },
  {
    id: 'mother-cooks-soup',
    hebrew: 'אמא מבשלת מרק חם בערב היום',
    source: 'curated',
    glossary: [
      { he: 'אמא', en: 'mother', es: 'mamá' },
      { he: 'מבשלת', en: 'cooks', es: 'cocina' },
      { he: 'מרק', en: 'soup', es: 'sopa' },
      { he: 'חם', en: 'hot', es: 'caliente' },
      { he: 'בערב', en: 'in the evening', es: 'por la tarde' },
    ],
  },
  {
    id: 'book-on-table',
    hebrew: 'הספר נמצא על השולחן בחדר',
    source: 'curated',
    glossary: [
      { he: 'הספר', en: 'the book', es: 'el libro' },
      { he: 'נמצא', en: 'is located', es: 'está' },
      { he: 'על', en: 'on', es: 'sobre' },
      { he: 'השולחן', en: 'the table', es: 'la mesa' },
      { he: 'בחדר', en: 'in the room', es: 'en la habitación' },
    ],
  },
  {
    id: 'friends-learn-together',
    hebrew: 'החברים לומדים עברית יחד בכיתה',
    source: 'curated',
    glossary: [
      { he: 'החברים', en: 'the friends', es: 'los amigos' },
      { he: 'לומדים', en: 'learn', es: 'aprenden' },
      { he: 'עברית', en: 'Hebrew', es: 'hebreo' },
      { he: 'יחד', en: 'together', es: 'juntos' },
      { he: 'בכיתה', en: 'in class', es: 'en clase' },
    ],
  },
  {
    id: 'strong-wind-tonight',
    hebrew: 'הרוח חזקה הלילה ליד הים',
    source: 'curated',
    glossary: [
      { he: 'הרוח', en: 'the wind', es: 'el viento' },
      { he: 'חזקה', en: 'strong', es: 'fuerte' },
      { he: 'הלילה', en: 'tonight', es: 'esta noche' },
      { he: 'ליד', en: 'near', es: 'cerca de' },
      { he: 'הים', en: 'the sea', es: 'el mar' },
    ],
  },
  {
    id: 'shop-closes-early',
    hebrew: 'החנות נסגרת מוקדם ביום שישי',
    source: 'curated',
    glossary: [
      { he: 'החנות', en: 'the shop', es: 'la tienda' },
      { he: 'נסגרת', en: 'closes', es: 'cierra' },
      { he: 'מוקדם', en: 'early', es: 'temprano' },
      { he: 'ביום', en: 'on the day of', es: 'el día' },
      { he: 'שישי', en: 'Friday', es: 'viernes' },
    ],
  },
  {
    id: 'help-with-bag',
    hebrew: 'אני צריך עזרה עם תיק כבד',
    source: 'curated',
    glossary: [
      { he: 'אני', en: 'I', es: 'yo' },
      { he: 'צריך', en: 'need', es: 'necesito' },
      { he: 'עזרה', en: 'help', es: 'ayuda' },
      { he: 'תיק', en: 'bag', es: 'bolsa' },
      { he: 'כבד', en: 'heavy', es: 'pesada' },
    ],
  },
  {
    id: 'dog-runs-fast',
    hebrew: 'הכלב רץ מהר בפארק בבוקר',
    source: 'curated',
    glossary: [
      { he: 'הכלב', en: 'the dog', es: 'el perro' },
      { he: 'רץ', en: 'runs', es: 'corre' },
      { he: 'מהר', en: 'fast', es: 'rápido' },
      { he: 'בפארק', en: 'in the park', es: 'en el parque' },
      { he: 'בבוקר', en: 'in the morning', es: 'por la mañana' },
    ],
  },
  {
    id: 'tea-with-mint',
    hebrew: 'התה חם ומתוק עם נענע',
    source: 'curated',
    glossary: [
      { he: 'התה', en: 'the tea', es: 'el té' },
      { he: 'חם', en: 'hot', es: 'caliente' },
      { he: 'ומתוק', en: 'and sweet', es: 'y dulce' },
      { he: 'עם', en: 'with', es: 'con' },
      { he: 'נענע', en: 'mint', es: 'menta' },
    ],
  },
  {
    id: 'travel-north',
    hebrew: 'אנחנו נוסעים לצפון ברכבת מחר',
    source: 'curated',
    glossary: [
      { he: 'אנחנו', en: 'we', es: 'nosotros' },
      { he: 'נוסעים', en: 'travel', es: 'viajamos' },
      { he: 'לצפון', en: 'to the north', es: 'al norte' },
      { he: 'ברכבת', en: 'by train', es: 'en tren' },
      { he: 'מחר', en: 'tomorrow', es: 'mañana' },
    ],
  },
  {
    id: 'phone-rings',
    hebrew: 'הטלפון מצלצל על השולחן עכשיו',
    source: 'curated',
    glossary: [
      { he: 'הטלפון', en: 'the phone', es: 'el teléfono' },
      { he: 'מצלצל', en: 'rings', es: 'suena' },
      { he: 'על', en: 'on', es: 'sobre' },
      { he: 'השולחן', en: 'the table', es: 'la mesa' },
      { he: 'עכשיו', en: 'now', es: 'ahora' },
    ],
  },
  {
    id: 'garden-of-flowers',
    hebrew: 'הגן מלא פרחים צבעוניים באביב',
    source: 'curated',
    glossary: [
      { he: 'הגן', en: 'the garden', es: 'el jardín' },
      { he: 'מלא', en: 'full', es: 'lleno' },
      { he: 'פרחים', en: 'flowers', es: 'flores' },
      { he: 'צבעוניים', en: 'colorful', es: 'de colores' },
      { he: 'באביב', en: 'in spring', es: 'en primavera' },
    ],
  },
  {
    id: 'short-letter',
    hebrew: 'אני כותב מכתב קצר לחבר',
    source: 'curated',
    glossary: [
      { he: 'אני', en: 'I', es: 'yo' },
      { he: 'כותב', en: 'write', es: 'escribo' },
      { he: 'מכתב', en: 'letter', es: 'carta' },
      { he: 'קצר', en: 'short', es: 'corta' },
      { he: 'לחבר', en: 'to a friend', es: 'a un amigo' },
    ],
  },
  {
    id: 'lesson-at-nine',
    hebrew: 'השיעור מתחיל בשעה תשע בבוקר',
    source: 'curated',
    glossary: [
      { he: 'השיעור', en: 'the lesson', es: 'la clase' },
      { he: 'מתחיל', en: 'begins', es: 'empieza' },
      { he: 'בשעה', en: 'at the hour of', es: 'a las' },
      { he: 'תשע', en: 'nine', es: 'nueve' },
      { he: 'בבוקר', en: 'in the morning', es: 'de la mañana' },
    ],
  },
  {
    id: 'market-spices',
    hebrew: 'לשוק יש ריח של תבלינים טריים',
    source: 'curated',
    glossary: [
      { he: 'לשוק', en: 'the market has', es: 'el mercado tiene' },
      { he: 'יש', en: 'there is', es: 'hay' },
      { he: 'ריח', en: 'smell', es: 'olor' },
      { he: 'תבלינים', en: 'spices', es: 'especias' },
      { he: 'טריים', en: 'fresh', es: 'frescas' },
    ],
  },
  {
    id: 'bright-stars',
    hebrew: 'הכוכבים בהירים בשמיים מעל העיר הלילה',
    source: 'curated',
    glossary: [
      { he: 'הכוכבים', en: 'the stars', es: 'las estrellas' },
      { he: 'בהירים', en: 'bright', es: 'brillantes' },
      { he: 'בשמיים', en: 'in the sky', es: 'en el cielo' },
      { he: 'מעל העיר', en: 'above the city', es: 'sobre la ciudad' },
      { he: 'הלילה', en: 'tonight', es: 'esta noche' },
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
