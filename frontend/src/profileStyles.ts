// Module: profile styles catalogue
// Purpose: Name every emblem, name colour, level medal and celebration. What opens each one is decided by the server.
// Notes: An emblem is a Hebrew noun with its own painting and what it stands for, so a reward also teaches a word.
//        Nouns are used on purpose: they fit any learner, whatever their gender.

import { FRAME_MATERIALS, MATERIAL_NAMES, type FrameMaterial } from './profileRewards';
import type { Locale } from './types';

type Names = Record<Locale, string>;
export const STYLE_KINDS = ['emblem', 'name', 'medal', 'party'] as const;
export type StyleKind = (typeof STYLE_KINDS)[number];

function place(id: string | undefined, kind: StyleKind): number {
  const number = new RegExp(`^${kind}-(\\d{2})$`).exec(id ?? '')?.[1];
  return number ? Number(number) - 1 : -1;
}

export interface ProfileEmblem {
  /** Key of the word painting it shows. */
  picture: string;
  hebrew: string;
  romanization: string;
  word: Names;
  meaning: Names;
}

type EmblemEntry = readonly [picture: string, hebrew: string, romanization: string, en: string, es: string, meansEn: string, meansEs: string, meansHe: string];

const EMBLEMS: readonly EmblemEntry[] = [
  ['nature.flower', 'פרח', 'perach', 'Flower', 'Flor', 'growth', 'crecimiento', 'צמיחה'],
  ['nature.bird', 'ציפור', 'tzipor', 'Bird', 'Pájaro', 'song', 'canto', 'שירה'],
  ['food.coffee', 'קפה', 'kafe', 'Coffee', 'Café', 'energy', 'energía', 'אנרגיה'],
  ['weather.cloud', 'ענן', 'anan', 'Cloud', 'Nube', 'dreams', 'sueños', 'חלומות'],
  ['nature.cat', 'חתול', 'chatul', 'Cat', 'Gato', 'curiosity', 'curiosidad', 'סקרנות'],
  ['food.apple', 'תפוח', 'tapuach', 'Apple', 'Manzana', 'sweetness', 'dulzura', 'מתיקות'],
  ['nature.dog', 'כלב', 'kelev', 'Dog', 'Perro', 'loyalty', 'lealtad', 'נאמנות'],
  ['transport.bicycle', 'אופניים', 'ofanayim', 'Bicycle', 'Bicicleta', 'balance', 'equilibrio', 'איזון'],
  ['nature.garden', 'גינה', 'gina', 'Garden', 'Jardín', 'care', 'cuidado', 'טיפוח'],
  ['weather.umbrella', 'מטרייה', 'mitriya', 'Umbrella', 'Paraguas', 'shelter', 'protección', 'הגנה'],
  ['home.window', 'חלון', 'chalon', 'Window', 'Ventana', 'openness', 'apertura', 'פתיחות'],
  ['transport.map', 'מפה', 'mapa', 'Map', 'Mapa', 'direction', 'rumbo', 'כיוון'],
  ['home.door', 'דלת', 'delet', 'Door', 'Puerta', 'opportunity', 'oportunidad', 'הזדמנות'],
  ['weather.wind', 'רוח', 'ruach', 'Wind', 'Viento', 'freedom', 'libertad', 'חופש'],
  ['food.bread', 'לחם', 'lechem', 'Bread', 'Pan', 'warmth', 'calidez', 'חום'],
  ['nature.stream', 'נחל', 'nachal', 'Stream', 'Arroyo', 'flow', 'fluidez', 'זרימה'],
  ['transport.train', 'רכבת', 'rakevet', 'Train', 'Tren', 'momentum', 'impulso', 'תנופה'],
  ['nature.field', 'שדה', 'sade', 'Field', 'Campo', 'patience', 'paciencia', 'סבלנות'],
  ['home.key', 'מפתח', 'mafteach', 'Key', 'Llave', 'discovery', 'descubrimiento', 'גילוי'],
  ['weather.rain', 'גשם', 'geshem', 'Rain', 'Lluvia', 'renewal', 'renovación', 'התחדשות'],
  ['home.house', 'בית', 'bayit', 'House', 'Casa', 'belonging', 'pertenencia', 'שייכות'],
  ['nature.tree', 'עץ', 'etz', 'Tree', 'Árbol', 'roots', 'raíces', 'שורשים'],
  ['services.library', 'ספרייה', 'sifriya', 'Library', 'Biblioteca', 'wisdom', 'sabiduría', 'חוכמה'],
  ['nature.forest', 'יער', 'ya’ar', 'Forest', 'Bosque', 'mystery', 'misterio', 'מסתורין'],
  ['places.sea', 'ים', 'yam', 'Sea', 'Mar', 'depth', 'profundidad', 'עומק'],
  ['nature.desert', 'מדבר', 'midbar', 'Desert', 'Desierto', 'resilience', 'fortaleza', 'חוסן'],
  ['nature.mountain', 'הר', 'har', 'Mountain', 'Montaña', 'achievement', 'logro', 'הישג'],
  ['weather.sky', 'שמיים', 'shamayim', 'Sky', 'Cielo', 'infinity', 'infinito', 'אינסוף'],
  ['weather.sun', 'שמש', 'shemesh', 'Sun', 'Sol', 'light', 'luz', 'אור'],
  ['places.jerusalem', 'ירושלים', 'yerushalayim', 'Jerusalem', 'Jerusalén', 'legacy', 'legado', 'מורשת'],
];

export function profileEmblem(id: string | undefined): ProfileEmblem | undefined {
  const entry = EMBLEMS[place(id, 'emblem')];
  if (!entry) return undefined;
  const [picture, hebrew, romanization, en, es, meansEn, meansEs, meansHe] = entry;
  return { picture, hebrew, romanization, word: { en, es, he: hebrew }, meaning: { en: meansEn, es: meansEs, he: meansHe } };
}

export interface NameStyle {
  name: Names;
  /** Four light colours, readable on the dark theme. `deepColour` prepares them for the light one. */
  stops: readonly [string, string, string, string];
  /** From sunset on, the colour also flows. */
  flows: boolean;
}

type NameEntry = readonly [en: string, es: string, he: string, ...stops: [string, string, string, string]];

const NAME_STYLES: readonly NameEntry[] = [
  ['Dawn', 'Amanecer', 'שחר', '#ffc49a', '#ff9fb0', '#ffb0c8', '#ffd1a6'],
  ['Sea breeze', 'Brisa marina', 'רוח ים', '#7ff5d8', '#74d3ff', '#8fe6ff', '#9ff7e2'],
  ['Honey', 'Miel', 'דבש', '#ffe08a', '#ffbf4d', '#ffd27a', '#fff0b8'],
  ['Mint', 'Menta', 'נענע', '#a8f5c8', '#6fe3b0', '#c4ffdc', '#8bedc0'],
  ['Lavender', 'Lavanda', 'לבנדר', '#d9c8ff', '#b9a4ff', '#e6d9ff', '#c9b6ff'],
  ['Pomegranate', 'Granada', 'רימון', '#ff9fae', '#ff7f97', '#ffc0c9', '#ff93a8'],
  ['Olive', 'Olivo', 'זית', '#d5e79a', '#a9cc6a', '#e8f2bd', '#bfda80'],
  ['Sky', 'Cielo', 'שמיים', '#a9d8ff', '#7fbcff', '#cfeaff', '#93caff'],
  ['Peach', 'Melocotón', 'אפרסק', '#ffd0b0', '#ffb08f', '#ffe2cc', '#ffbf9f'],
  ['Rose', 'Rosa', 'ורד', '#ffc2dc', '#ff9cc6', '#ffdcec', '#ffafd2'],
  ['Desert sand', 'Arena del desierto', 'חול מדבר', '#f5dcae', '#e0b87a', '#fbeccd', '#ebc992'],
  ['Eucalyptus', 'Eucalipto', 'אקליפטוס', '#b4e6da', '#84cdbf', '#d4f5ee', '#9cdacd'],
  ['Sunset', 'Atardecer', 'שקיעה', '#ffd06b', '#ff9a6b', '#ff86b0', '#ffb37a'],
  ['Coral', 'Coral', 'אלמוג', '#ffb3a1', '#ff8a80', '#ffc9a8', '#ff9c94'],
  ['Moonlight', 'Luz de luna', 'אור ירח', '#e8f0ff', '#b8c8ff', '#ffffff', '#c9dcff'],
  ['Emerald', 'Esmeralda', 'אזמרגד', '#9dffc9', '#3fe39a', '#c9ffe2', '#62edb0'],
  ['Sapphire', 'Zafiro', 'ספיר', '#a6c8ff', '#74a4ff', '#c8e4ff', '#8cb4ff'],
  ['Amethyst', 'Amatista', 'אחלמה', '#e2b8ff', '#c28cff', '#f2d8ff', '#d1a2ff'],
  ['Neon', 'Neón', 'ניאון', '#ff8be0', '#5ff2ff', '#fff27a', '#ff9be8'],
  ['Copper', 'Cobre', 'נחושת', '#ffc7a0', '#e8935e', '#ffe0c8', '#f0a878'],
  ['Silver', 'Plata', 'כסף', '#ffffff', '#b4c4d8', '#eef4fb', '#c6d3e2'],
  ['Gold', 'Oro', 'זהב', '#fff1b0', '#f5bd3f', '#fffbe2', '#ffd76a'],
  ['Rainbow', 'Arcoíris', 'קשת', '#ff9a9a', '#ffd97a', '#7ff0b8', '#9fb8ff'],
  ['Northern lights', 'Aurora boreal', 'זוהר צפוני', '#7ff5d8', '#8fb8ff', '#d39bff', '#ff9fd0'],
];
const FIRST_FLOWING_NAME = 12;

export function nameStyle(id: string | undefined): NameStyle | undefined {
  const index = place(id, 'name');
  const entry = NAME_STYLES[index];
  if (!entry) return undefined;
  const [en, es, he, ...stops] = entry;
  return { name: { en, es, he }, stops, flows: index >= FIRST_FLOWING_NAME };
}

type Channels = [number, number, number];

/** WCAG contrast of a colour, given as 0 to 1 channels, against white. */
function contrastOnWhite(channels: Channels): number {
  const [r, g, b] = channels.map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4) as Channels;
  return 1.05 / (r * .2126 + g * .7152 + b * .0722 + .05);
}

/** The same hue, richer and dark enough to read on the light theme. */
export function deepColour(colour: string): string {
  let channels = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255) as Channels;
  const middle = (Math.max(...channels) + Math.min(...channels)) / 2;
  const strength = Math.max(...channels) - Math.min(...channels) > .2 ? 2.2 : 1.2;
  channels = channels.map((value) => Math.min(1, Math.max(0, middle + (value - middle) * strength))) as Channels;
  // Yellow turns to olive when it only gets darker, so warm colours also lose a little green and stay amber.
  const warm = channels[0] >= channels[1] && channels[1] > channels[2];
  while (contrastOnWhite(channels) < 5) channels = channels.map((value, index) => value * (warm && index === 1 ? .938 : .965)) as Channels;
  return `#${channels.map((value) => Math.floor(value * 255).toString(16).padStart(2, '0')).join('')}`;
}

/** The style object that `.name-style` in profile-styles.css reads: `--n` on the dark theme and `--d` on the light one. */
export function nameColours(style: NameStyle): React.CSSProperties {
  return Object.fromEntries(style.stops.flatMap((colour, index) => [[`--n${index + 1}`, colour], [`--d${index + 1}`, deepColour(colour)]])) as React.CSSProperties;
}

export const MEDAL_SHAPES = ['coin', 'hexagon', 'shield', 'flower', 'star', 'drop', 'diamond', 'sun', 'heart', 'shell', 'crown', 'compass'] as const;
export type MedalShape = (typeof MEDAL_SHAPES)[number];

const SHAPE_NAMES: Record<MedalShape, Names> = {
  coin: { en: 'Coin', es: 'Moneda', he: 'מטבע' },
  hexagon: { en: 'Hexagon', es: 'Hexágono', he: 'משושה' },
  shield: { en: 'Shield', es: 'Escudo', he: 'מגן' },
  flower: { en: 'Flower', es: 'Flor', he: 'פרח' },
  star: { en: 'Star', es: 'Estrella', he: 'כוכב' },
  drop: { en: 'Drop', es: 'Gota', he: 'טיפה' },
  diamond: { en: 'Diamond', es: 'Diamante', he: 'יהלום' },
  sun: { en: 'Sun', es: 'Sol', he: 'שמש' },
  heart: { en: 'Heart', es: 'Corazón', he: 'לב' },
  shell: { en: 'Shell', es: 'Concha', he: 'צדף' },
  crown: { en: 'Crown', es: 'Corona', he: 'כתר' },
  compass: { en: 'Compass rose', es: 'Rosa de los vientos', he: 'שושנת הרוחות' },
};

export interface LevelMedal { shape: MedalShape; material: FrameMaterial; name: Names }

/** Twelve shapes come twice: first in clay, bronze or silver, and later in turquoise, gold or aurora. */
export function levelMedal(id: string | undefined): LevelMedal | undefined {
  const index = place(id, 'medal');
  if (index < 0 || index >= MEDAL_SHAPES.length * 2) return undefined;
  const shape = MEDAL_SHAPES[index % MEDAL_SHAPES.length]!;
  const material = FRAME_MATERIALS[Math.floor(index / 4)]!;
  const name = (locale: Locale): string => `${SHAPE_NAMES[shape][locale]} · ${MATERIAL_NAMES[material][locale]}`;
  return { shape, material, name: { en: name('en'), es: name('es'), he: name('he') } };
}

export type PartyShape = 'paper' | 'spark' | 'petal' | 'letter' | 'bubble' | 'leaf' | 'star' | 'heart' | 'drop' | 'note' | 'snow'
  | 'butterfly' | 'orange' | 'lantern' | 'dove' | 'firefly' | 'kite' | 'gem' | 'comet' | 'ribbon';
export type PartyMotion = 'rain' | 'rise' | 'burst' | 'swirl' | 'fireworks';
export interface Party { name: Names; shape: PartyShape; motion: PartyMotion; colours: readonly string[] }

type PartyEntry = readonly [shape: PartyShape, motion: PartyMotion, en: string, es: string, he: string, colours: readonly string[]];

const PARTIES: readonly PartyEntry[] = [
  ['paper', 'rain', 'Confetti', 'Confeti', 'קונפטי', ['#ff6b8b', '#ffd36b', '#5eead4', '#8ab4ff', '#c99bff']],
  ['spark', 'burst', 'Sparks', 'Chispas', 'ניצוצות', ['#ffe9a6', '#ffb547', '#ff7a3d']],
  ['petal', 'rain', 'Anemone petals', 'Pétalos de anémona', 'עלי כלנית', ['#f0384f', '#ff6f83', '#c81e3a']],
  ['letter', 'rise', 'Hebrew letters', 'Letras hebreas', 'אותיות עבריות', ['#f4e7bf', '#a78bfa', '#5eead4']],
  ['bubble', 'rise', 'Bubbles', 'Burbujas', 'בועות', ['#bdf3ff', '#d9c8ff', '#ffd6ec']],
  ['leaf', 'swirl', 'Olive leaves', 'Hojas de olivo', 'עלי זית', ['#8fbf6a', '#5c8f4a', '#d9e8a8']],
  ['star', 'burst', 'Stars', 'Estrellas', 'כוכבים', ['#ffe066', '#fff3bf', '#9db8ff']],
  ['heart', 'rise', 'Hearts', 'Corazones', 'לבבות', ['#ff6b9d', '#ff9ec4', '#ff4f6d']],
  ['drop', 'rain', 'Summer rain', 'Lluvia de verano', 'גשם קיץ', ['#8bdcff', '#58b8f0', '#d3f3ff']],
  ['note', 'rise', 'Music notes', 'Notas musicales', 'תווים', ['#ff8fd0', '#8be6ff', '#ffe27a']],
  ['snow', 'rain', 'Hermon snow', 'Nieve del Hermón', 'שלג בחרמון', ['#ffffff', '#dcefff', '#bcd9ff']],
  ['butterfly', 'swirl', 'Butterflies', 'Mariposas', 'פרפרים', ['#ffb547', '#8ab4ff', '#ff8fd0']],
  ['orange', 'burst', 'Jaffa oranges', 'Naranjas de Yafo', 'תפוזי יפו', ['#ff9a2e', '#ffb45c', '#ff8416']],
  ['lantern', 'rise', 'Lanterns', 'Farolillos', 'פנסים', ['#ffb547', '#ff8a5c', '#ffd98a']],
  ['dove', 'rise', 'Doves', 'Palomas', 'יונים', ['#ffffff', '#eaf4ff', '#dbe9fb']],
  ['firefly', 'swirl', 'Fireflies', 'Luciérnagas', 'גחליליות', ['#f6ff8a', '#ffe066', '#c9ff9e']],
  ['kite', 'rise', 'Kites', 'Cometas', 'עפיפונים', ['#ff6b6b', '#ffd36b', '#4fd1c5', '#7aa2ff']],
  ['gem', 'burst', 'Gems', 'Gemas', 'אבני חן', ['#5eead4', '#8ab4ff', '#c99bff', '#ff8fb8']],
  ['comet', 'rain', 'Shooting stars', 'Estrellas fugaces', 'כוכבים נופלים', ['#ffffff', '#ffe9a6', '#9fd0ff']],
  ['ribbon', 'swirl', 'Ribbons', 'Cintas', 'סרטים', ['#ff6b8b', '#ffd36b', '#5eead4', '#8ab4ff']],
  ['spark', 'fireworks', 'Fireworks', 'Fuegos artificiales', 'זיקוקים', ['#ffe066', '#ff6b8b', '#5eead4', '#8ab4ff', '#c99bff']],
  ['letter', 'fireworks', 'Golden alef-bet', 'Álef-bet dorado', 'אלף־בית מזהב', ['#fff1b0', '#ffd76a', '#f5bd3f']],
];

/** What plays when a learner has not chosen a celebration. */
export const DEFAULT_PARTY = 'party-01';

export function party(id: string | undefined): Party | undefined {
  const entry = PARTIES[place(id, 'party')];
  if (!entry) return undefined;
  const [shape, motion, en, es, he, colours] = entry;
  return { shape, motion, colours, name: { en, es, he } };
}

export const STYLE_TOTALS: Record<StyleKind, number> = {
  emblem: EMBLEMS.length, name: NAME_STYLES.length, medal: MEDAL_SHAPES.length * 2, party: PARTIES.length,
};

export function styleName(id: string, locale: Locale): string {
  return (profileEmblem(id)?.word ?? nameStyle(id)?.name ?? levelMedal(id)?.name ?? party(id)?.name)?.[locale] ?? '';
}
