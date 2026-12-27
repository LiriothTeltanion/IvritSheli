// Module: profile rewards catalogue
// Purpose: Name every avatar frame, Hebrew phrase and profile scene. What each one costs is decided by the server.
// Notes: Frames are fifteen families in six materials. The first fifteen show every family in the plainest one, so
//        a beginner sees variety early and each later round comes back richer.

import type { Locale } from './types';

export const FRAME_FAMILIES = [
  'olive', 'mosaic', 'sea', 'sun', 'letters', 'citrus', 'anemone', 'arches', 'stars', 'music',
  'pomegranate', 'doves', 'hamsa', 'neon', 'flames',
] as const;
export type FrameFamily = (typeof FRAME_FAMILIES)[number];

export const FRAME_MATERIALS = ['clay', 'bronze', 'silver', 'turquoise', 'gold', 'aurora'] as const;
export type FrameMaterial = (typeof FRAME_MATERIALS)[number];

const FAMILY_NAMES: Record<FrameFamily, Record<Locale, string>> = {
  olive: { en: 'Olive wreath', es: 'Corona de olivo', he: 'זר עלי זית' },
  mosaic: { en: 'Mosaic', es: 'Mosaico', he: 'פסיפס' },
  sea: { en: 'Mediterranean', es: 'Mediterráneo', he: 'הים התיכון' },
  sun: { en: 'Negev sun', es: 'Sol del Néguev', he: 'שמש הנגב' },
  letters: { en: 'Alef-bet', es: 'Álef-bet', he: 'אלף־בית' },
  citrus: { en: 'Jaffa orange', es: 'Naranja de Yafo', he: 'תפוז יפו' },
  anemone: { en: 'Anemones', es: 'Anémonas', he: 'כלניות' },
  arches: { en: 'Jerusalem arches', es: 'Arcos de Jerusalén', he: 'קשתות ירושלים' },
  stars: { en: 'Desert night', es: 'Noche del desierto', he: 'ליל מדבר' },
  music: { en: 'Melody', es: 'Melodía', he: 'מנגינה' },
  pomegranate: { en: 'Pomegranates', es: 'Granadas', he: 'רימונים' },
  doves: { en: 'Doves', es: 'Palomas', he: 'יונים' },
  hamsa: { en: 'Hamsa', es: 'Jamsa', he: 'חמסה' },
  neon: { en: 'Tel Aviv neon', es: 'Neón de Tel Aviv', he: 'ניאון תל אביב' },
  flames: { en: 'Candlelight', es: 'Luz de velas', he: 'אור נרות' },
};

export const MATERIAL_NAMES: Record<FrameMaterial, Record<Locale, string>> = {
  clay: { en: 'clay', es: 'barro', he: 'חֵמר' },
  bronze: { en: 'bronze', es: 'bronce', he: 'ארד' },
  silver: { en: 'silver', es: 'plata', he: 'כסף' },
  turquoise: { en: 'turquoise', es: 'turquesa', he: 'טורקיז' },
  gold: { en: 'gold', es: 'oro', he: 'זהב' },
  aurora: { en: 'aurora', es: 'aurora', he: 'זוהר' },
};

export interface FrameDesign {
  family: FrameFamily;
  material: FrameMaterial;
  /** 0 for clay, 5 for aurora. */
  tier: number;
}

export function frameDesign(id: string | undefined): FrameDesign | undefined {
  const position = /^frame-(\d{2})$/.exec(id ?? '')?.[1];
  const index = Number(position) - 1;
  if (!position || index < 0 || index >= FRAME_FAMILIES.length * FRAME_MATERIALS.length) return undefined;
  const tier = Math.floor(index / FRAME_FAMILIES.length);
  return { family: FRAME_FAMILIES[index % FRAME_FAMILIES.length]!, material: FRAME_MATERIALS[tier]!, tier };
}

export function frameName(id: string, locale: Locale): string {
  const design = frameDesign(id);
  return design ? `${FAMILY_NAMES[design.family][locale]} · ${MATERIAL_NAMES[design.material][locale]}` : '';
}

export interface ProfilePhrase {
  hebrew: string;
  romanization: string;
  en: string;
  es: string;
}

type PhraseEntry = readonly [hebrew: string, romanization: string, en: string, es: string];

/** Everyday sayings, in unlocking order. Each one reads the same for any speaker, so nobody is misgendered. */
const PHRASES: readonly PhraseEntry[] = [
  ['יאללה, קדימה!', 'yalla, kadima!', 'Come on, let’s go!', '¡Venga, vamos!'],
  ['לאט לאט', 'le’at le’at', 'Little by little', 'Poco a poco'],
  ['סבבה', 'sababa', 'Cool, all good', 'Genial, todo bien'],
  ['בוקר אור', 'boker or', 'A morning of light', 'Una mañana de luz'],
  ['אין בעיה', 'ein be’aya', 'No problem', 'Sin problema'],
  ['יהיה בסדר', 'yihye beseder', 'It will be fine', 'Todo saldrá bien'],
  ['איזה כיף!', 'eize kef!', 'What fun!', '¡Qué divertido!'],
  ['אחלה', 'achla', 'Great', 'Estupendo'],
  ['בכיף!', 'bechef!', 'With pleasure!', '¡Con gusto!'],
  ['כל הכבוד!', 'kol hakavod!', 'Well done!', '¡Bravo!'],
  ['צעד אחר צעד', 'tza’ad achar tza’ad', 'Step by step', 'Paso a paso'],
  ['תודה רבה', 'toda raba', 'Thank you very much', 'Muchas gracias'],
  ['בהצלחה!', 'behatzlacha!', 'Good luck!', '¡Mucho éxito!'],
  ['איזה יופי!', 'eize yofi!', 'How lovely!', '¡Qué bonito!'],
  ['לומדים כל יום', 'lomdim kol yom', 'Learning every day', 'Aprendiendo cada día'],
  ['על הדרך', 'al haderech', 'Along the way', 'De camino'],
  ['שמש בלב', 'shemesh balev', 'Sunshine in the heart', 'Sol en el corazón'],
  ['מזל טוב!', 'mazal tov!', 'Congratulations!', '¡Felicidades!'],
  ['אין כמו בבית', 'ein kmo babayit', 'There’s no place like home', 'Como en casa, en ningún sitio'],
  ['עוד מילה ועוד מילה', 'od mila ve’od mila', 'One more word, and another', 'Una palabra más, y otra'],
  ['מתוק כמו דבש', 'matok kmo dvash', 'Sweet as honey', 'Dulce como la miel'],
  ['חבל על הזמן!', 'chaval al hazman!', 'Out of this world! (slang)', '¡Una pasada! (coloquial)'],
  ['לב זהב', 'lev zahav', 'Heart of gold', 'Corazón de oro'],
  ['בתיאבון!', 'bete’avon!', 'Enjoy your meal!', '¡Buen provecho!'],
  ['נשמה טובה', 'neshama tova', 'A good soul', 'Un alma buena'],
  ['מדברים עברית', 'medabrim ivrit', 'We speak Hebrew', 'Hablamos hebreo'],
  ['ראש טוב', 'rosh tov', 'Good vibes', 'Buena onda'],
  ['הכול אפשרי', 'hakol efshari', 'Everything is possible', 'Todo es posible'],
  ['מלב אל לב', 'milev el lev', 'From heart to heart', 'De corazón a corazón'],
  ['כוכב עולה', 'kochav ole', 'Rising star', 'Estrella en ascenso'],
  ['שלום עולם', 'shalom olam', 'Hello, world', 'Hola, mundo'],
  ['סוף הדרך!', 'sof haderech!', 'The best there is! (slang)', '¡Lo máximo! (coloquial)'],
  ['אור גדול', 'or gadol', 'A great light', 'Una gran luz'],
  ['תענוג', 'ta’anug', 'Pure delight', 'Una delicia'],
  ['הדרך היא היעד', 'haderech hi haya’ad', 'The journey is the destination', 'El camino es la meta'],
  ['חלום שמתגשם', 'chalom shemitgashem', 'A dream coming true', 'Un sueño que se cumple'],
  ['הכי טוב שיש', 'hachi tov sheyesh', 'The best there is', 'Lo mejor que hay'],
  ['אם תרצו, אין זו אגדה', 'im tirtzu, ein zo agada', 'If you will it, it is no dream (Herzl)', 'Si lo queréis, no será un sueño (Herzl)'],
  ['השמיים הם הגבול', 'hashamayim hem hagvul', 'The sky is the limit', 'El cielo es el límite'],
  ['עברית שלי', 'ivrit sheli', 'My Hebrew', 'Mi hebreo'],
];

export const PHRASE_TOTAL = PHRASES.length;
/** How many colour treatments the phrases rotate through. */
export const PHRASE_STYLES = 10;

export function profilePhrase(id: string | undefined): (ProfilePhrase & { style: number }) | undefined {
  const index = Number(/^phrase-(\d{2})$/.exec(id ?? '')?.[1]) - 1;
  const entry = PHRASES[index];
  if (!entry) return undefined;
  const [hebrew, romanization, en, es] = entry;
  return { hebrew, romanization, en, es, style: index % PHRASE_STYLES };
}

export interface ProfileScene {
  /** Key of the word painting it shows. */
  picture: string;
  name: Record<Locale, string>;
}

type SceneEntry = readonly [picture: string, en: string, es: string, he: string];

/** Two to start with, then one for every five levels. The last one waits at level 100. */
const SCENES: readonly SceneEntry[] = [
  ['nature.desert', 'Negev dunes', 'Dunas del Néguev', 'דיונות הנגב'],
  ['places.sea', 'Mediterranean waves', 'Olas del Mediterráneo', 'גלי הים התיכון'],
  ['weather.sun', 'Morning sun', 'Sol de la mañana', 'שמש הבוקר'],
  ['nature.stream', 'Oleander stream', 'Arroyo de adelfas', 'נחל הרדופים'],
  ['transport.street', 'Quiet street', 'Calle tranquila', 'רחוב שקט'],
  ['nature.nature', 'Anemone fields', 'Campos de anémonas', 'שדות כלניות'],
  ['places.beach', 'A day at the beach', 'Un día de playa', 'יום בחוף'],
  ['nature.forest', 'Pine forest', 'Bosque de pinos', 'יער אורנים'],
  ['places.city', 'City café', 'Café de la ciudad', 'בית קפה בעיר'],
  ['weather.rain', 'Rain on the window', 'Lluvia en la ventana', 'גשם על החלון'],
  ['places.tel_aviv', 'Tel Aviv promenade', 'Paseo de Tel Aviv', 'הטיילת בתל אביב'],
  ['services.library', 'The library', 'La biblioteca', 'הספרייה'],
  ['nature.mountain', 'Mountain path', 'Sendero de montaña', 'שביל בהר'],
  ['transport.train', 'The next train', 'El próximo tren', 'הרכבת הבאה'],
  ['weather.sky', 'Storks in the sky', 'Cigüeñas en el cielo', 'חסידות בשמיים'],
  ['places.haifa', 'Haifa bay', 'Bahía de Haifa', 'מפרץ חיפה'],
  ['time.morning', 'First coffee', 'Primer café', 'הקפה הראשון'],
  ['weather.winter', 'Winter at the door', 'El invierno en la puerta', 'חורף בפתח'],
  ['time.evening', 'Lights at dusk', 'Luces al anochecer', 'אורות בין ערביים'],
  ['places.beer_sheva', 'Be’er Sheva sunset', 'Atardecer en Beer Sheva', 'שקיעה בבאר שבע'],
  ['nature.tree', 'The old olive tree', 'El viejo olivo', 'עץ הזית העתיק'],
  ['places.jerusalem', 'Jerusalem stairs', 'Escaleras de Jerusalén', 'מדרגות ירושלים'],
];

export const SCENE_TOTAL = SCENES.length;

export function profileScene(id: string | undefined): ProfileScene | undefined {
  const entry = SCENES[Number(/^scene-(\d{2})$/.exec(id ?? '')?.[1]) - 1];
  return entry && { picture: entry[0], name: { en: entry[1], es: entry[2], he: entry[3] } };
}
