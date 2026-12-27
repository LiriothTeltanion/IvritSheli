// Module: landing words
// Purpose: Pair every phrase and word on the public landing with the reviewed picture that shows it.

import type { DictionaryVisual, Locale } from './types';

type LocalizedText = Readonly<Record<Locale, string>>;

export interface HeroSituation {
  id: string;
  label: LocalizedText;
  hebrew: string;
  transliteration: string;
  meaning: LocalizedText;
  /** The reviewed scene that shows what the phrase says; without one the card shows the journey map. */
  visual: DictionaryVisual | null;
}

/* Alternative texts repeat the reviewed dictionary entries word for word; landingWords.test.ts compares them. */
export const HERO_SITUATIONS: readonly HeroSituation[] = [
  {
    id: 'cafe',
    label: { en: 'Tel Aviv café', es: 'Café en Tel Aviv', he: 'קפה בתל אביב' },
    hebrew: 'קָפֶה בְּבַקָּשָׁה',
    transliteration: 'kafe bevakasha',
    meaning: { en: 'Coffee, please', es: 'Un café, por favor', he: 'קפה, בבקשה' },
    visual: {
      key: 'food.coffee',
      emoji: '',
      alt: { en: 'A warm cup of coffee', es: 'Una taza de café caliente', he: 'כוס קפה חם' },
    },
  },
  {
    id: 'greeting',
    label: { en: 'Saying hello', es: 'Saludar', he: 'אומרים שלום' },
    hebrew: 'שָׁלוֹם, מַה נִּשְׁמַע?',
    transliteration: 'shalom, ma nishma?',
    meaning: { en: 'Hello, what’s up?', es: 'Hola, ¿qué tal?', he: 'שלום, מה נשמע?' },
    visual: {
      key: 'greetings.hello',
      emoji: '',
      alt: {
        en: 'Two neighbors facing each other and waving hello',
        es: 'Dos vecinos frente a frente saludándose con la mano',
        he: 'שני שכנים עומדים זה מול זה ומנופפים לשלום',
      },
    },
  },
  {
    id: 'train',
    label: { en: 'At the station', es: 'En la estación', he: 'בתחנה' },
    hebrew: 'אֵיפֹה הָרַכֶּבֶת?',
    transliteration: 'eifo ha-rakevet?',
    meaning: { en: 'Where is the train?', es: '¿Dónde está el tren?', he: 'איפה הרכבת?' },
    visual: {
      key: 'transport.train',
      emoji: '',
      alt: { en: 'A passenger train', es: 'Un tren de pasajeros', he: 'רכבת נוסעים' },
    },
  },
  {
    id: 'way',
    label: { en: 'Living Hebrew', es: 'Hebreo vivo', he: 'עברית חיה' },
    hebrew: 'הַדֶּרֶךְ שֶׁלְּךָ לְעִבְרִית',
    transliteration: 'ha-derekh shelkha le-ivrit',
    meaning: { en: 'Your way to Hebrew', es: 'Tu camino hacia el hebreo', he: 'הדרך שלך לעברית' },
    visual: null,
  },
];

export interface ShowcaseWord {
  hebrew: string;
  transliteration: string;
  meaning: LocalizedText;
  /** Which chapter of the public illustrated collection holds the word. */
  volume: 1 | 2;
  visual: DictionaryVisual;
}

export const SHOWCASE_WORDS: readonly ShowcaseWord[] = [
  {
    hebrew: 'יָם',
    transliteration: 'yam',
    meaning: { en: 'sea', es: 'mar', he: '' },
    volume: 1,
    visual: {
      key: 'places.sea',
      emoji: '',
      alt: { en: 'Blue waves on the Mediterranean Sea', es: 'Olas azules del mar Mediterráneo', he: 'גלים כחולים בים התיכון' },
    },
  },
  {
    hebrew: 'חָתוּל',
    transliteration: 'khatul',
    meaning: { en: 'cat', es: 'gato', he: '' },
    volume: 1,
    visual: {
      key: 'nature.cat',
      emoji: '',
      alt: { en: 'A street cat resting in the shade', es: 'Un gato callejero descansando a la sombra', he: 'חתול רחוב נח בצל' },
    },
  },
  {
    hebrew: 'פֶּרַח',
    transliteration: 'perakh',
    meaning: { en: 'flower', es: 'flor', he: '' },
    volume: 1,
    visual: {
      key: 'nature.flower',
      emoji: '',
      alt: { en: 'A fresh bouquet for Shabbat', es: 'Un ramo fresco para Shabat', he: 'זר פרחים טרי לשבת' },
    },
  },
  {
    hebrew: 'תֵּה',
    transliteration: 'te',
    meaning: { en: 'tea', es: 'té', he: '' },
    volume: 1,
    visual: {
      key: 'food.tea',
      emoji: '',
      alt: { en: 'A warm cup of tea', es: 'Una taza de té caliente', he: 'כוס תה חם' },
    },
  },
  {
    hebrew: 'אוֹפַנַּיִם',
    transliteration: 'ofanayim',
    meaning: { en: 'bicycle', es: 'bicicleta', he: '' },
    volume: 1,
    visual: {
      key: 'transport.bicycle',
      emoji: '',
      alt: { en: 'A bicycle beside a city bike lane', es: 'Una bicicleta junto a un carril urbano', he: 'אופניים ליד שביל אופניים עירוני' },
    },
  },
  {
    hebrew: 'מַפְתֵּחַ',
    transliteration: 'mafteakh',
    meaning: { en: 'key', es: 'llave', he: '' },
    volume: 2,
    visual: {
      key: 'home.key',
      emoji: '',
      alt: {
        en: 'A hand turns a key inside the lock of a front door',
        es: 'Una mano gira una llave dentro de la cerradura de una puerta principal',
        he: 'יד מסובבת מפתח בתוך המנעול של דלת הכניסה',
      },
    },
  },
];
