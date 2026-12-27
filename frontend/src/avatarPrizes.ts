// Module: avatar prize names
// Purpose: Name the trophies and garlands in the three interface languages, in the order of their pictures.
// Notes: The position in each list is the number in the file name and in the avatar code. New names go at the end.

import type { Locale } from './types';

type Names = readonly (readonly [en: string, es: string, he: string])[];

export const TROPHIES: Names = [
  ['Olive cup', 'Copa del olivo', 'גביע הזית'], ['Star cup', 'Copa de la estrella', 'גביע הכוכב'], ['Golden cup', 'Copa de oro', 'גביע הזהב'],
  ['Book of light', 'Libro de luz', 'ספר האור'], ['Golden voice', 'Voz de oro', 'קול הזהב'], ['Silver quill', 'Pluma de plata', 'נוצת הכסף'],
  ['Ruby pomegranate', 'Granada de rubíes', 'רימון האודם'], ['Bronze lion', 'León de bronce', 'אריה הארד'], ['Crystal wave', 'Ola de cristal', 'גל הבדולח'],
  ['Listening shell', 'Caracola que escucha', 'הקונכייה המקשיבה'], ['Blue hamsa', 'Jamsa azul', 'החמסה הכחולה'], ['Dove of peace', 'Paloma de la paz', 'יונת השלום'],
  ['Golden globe', 'Globo de oro', 'גלובוס הזהב'], ['Crystal flame', 'Llama de cristal', 'להבת הבדולח'], ['Sapphire crown', 'Corona de zafiros', 'כתר הספיר'],
  ['Lighthouse', 'Faro', 'המגדלור'], ['Silver rocket', 'Cohete de plata', 'הטיל הכסוף'], ['Emerald tree', 'Árbol de esmeraldas', 'עץ האזמרגד'],
  ['Star shield', 'Escudo de la estrella', 'מגן הכוכב'], ['Wise owl', 'Búho sabio', 'הינשוף החכם'], ['Crystal summit', 'Cumbre de cristal', 'פסגת הבדולח'],
  ['Key of words', 'Llave de las palabras', 'מפתח המילים'], ['Diamond hand', 'Mano del diamante', 'יד היהלום'], ['Cup of light', 'Copa de la luz', 'גביע האור'],
];

export const GARLANDS: Names = [
  ['Olive branches', 'Ramas de olivo', 'ענפי זית'], ['Anemones', 'Anémonas', 'כלניות'], ['Jaffa oranges', 'Naranjas de Yafo', 'תפוזי יפו'],
  ['Garden lights', 'Luces de jardín', 'אורות בגינה'], ['Autumn leaves', 'Hojas de otoño', 'עלי סתיו'], ['Seashells', 'Conchas del mar', 'צדפים'],
  ['Pomegranates', 'Granadas', 'רימונים'], ['Stars and ribbon', 'Estrellas y cinta', 'כוכבים וסרט'], ['Paper lanterns', 'Farolillos', 'פנסי נייר'],
  ['Lavender and daisies', 'Lavanda y margaritas', 'לבנדר וחרציות'], ['Blue butterflies', 'Mariposas azules', 'פרפרים כחולים'], ['Golden laurel', 'Laurel de oro', 'דפנת הזהב'],
];

/** The name of a trophy or garland by its one-based number. */
export function prizeName(kind: 'trophy' | 'garland', position: number, locale: Locale): string {
  const names = (kind === 'trophy' ? TROPHIES : GARLANDS)[position - 1];
  return names ? names[locale === 'en' ? 0 : locale === 'es' ? 1 : 2] : '';
}

export function trophyPicture(position: number): string {
  return `/assets/avatars/kit/trophy-${String(position).padStart(2, '0')}.webp`;
}
