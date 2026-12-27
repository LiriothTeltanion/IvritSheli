// Module: avatar studio copy
// Purpose: Hold the words of the avatar studio in the three interface languages, and which parts belong together.

import type { AvatarPart } from './avatarMaker';
import type { AvatarFamily } from './profileAvatarPresets';
import type { Locale } from './types';

export const PART_GROUPS = {
  looks: [],
  face: ['face', 'skin'],
  hair: ['hair', 'hairColor', 'beard'],
  extras: ['glasses', 'hat', 'earrings'],
  clothes: ['clothes', 'clothesColor'],
  scene: ['place', 'scene'],
  aura: ['aura'],
  garland: ['garland'],
  trophy: ['trophy'],
  sticker: ['sticker'],
} as const satisfies Record<string, readonly AvatarPart[]>;

export type PartGroup = keyof typeof PART_GROUPS;

interface AvatarStudioCopy {
  title: string; portraits: string; maker: string; portrait: string; parts: string;
  look: string; use: string; wearing: string; surprise: string; undo: string; clear: string;
  atLevel: (level: number) => string; opensAt: (level: number) => string; atSteps: (steps: number) => string; opensAtSteps: (steps: number) => string; trophyPrizes: (open: number, total: number) => string; prizes: (open: number, total: number) => string;
  families: Record<AvatarFamily | 'all' | 'label', string>;
  groups: Record<PartGroup, string>;
  part: Record<AvatarPart, string>;
}

const COPY: Record<Locale, AvatarStudioCopy> = {
  en: {
    title: 'Avatar', portraits: 'Portraits', maker: 'Make your own', portrait: 'Portrait', parts: 'Part of the avatar',
    look: 'Start from character', use: 'Use this avatar', wearing: 'This is your avatar', surprise: 'Surprise me', undo: 'Undo', clear: 'Use my photo or initial',
    atLevel: (level) => `Level ${level}`, opensAt: (level) => `Opens at level ${level}`,
    atSteps: (steps) => `${steps} steps`, opensAtSteps: (steps) => `Won at ${steps} word steps`,
    trophyPrizes: (open, total) => `${open} of ${total} yours. Every time a word goes up a level, you are one step closer.`,
    prizes: (open, total) => `${open} of ${total} yours. Try any of them on; you can wear the ones you have earned.`,
    families: { label: 'Kind of portrait', all: 'All', people: 'People', animals: 'Animals', dreams: 'Characters' },
    groups: { looks: 'Ideas', face: 'Face', hair: 'Hair', extras: 'Accessories', clothes: 'Clothes', scene: 'Background', aura: 'Lights', garland: 'Garlands', trophy: 'Trophies', sticker: 'Stickers' },
    part: {
      skin: 'Skin', face: 'Face', hair: 'Hairstyle', hairColor: 'Hair colour', beard: 'Beard', glasses: 'Glasses', earrings: 'Earrings', hat: 'On the head',
      clothes: 'Clothes', clothesColor: 'Clothes colour', scene: 'Background', place: 'Painted place', aura: 'Light', garland: 'Garland', trophy: 'Trophy', sticker: 'Sticker',
    },
  },
  es: {
    title: 'Avatar', portraits: 'Retratos', maker: 'Crear el tuyo', portrait: 'Retrato', parts: 'Parte del avatar',
    look: 'Empezar por el personaje', use: 'Usar este avatar', wearing: 'Este es tu avatar', surprise: 'Sorpréndeme', undo: 'Deshacer', clear: 'Usar mi foto o inicial',
    atLevel: (level) => `Nivel ${level}`, opensAt: (level) => `Se abre en el nivel ${level}`,
    atSteps: (steps) => `${steps} pasos`, opensAtSteps: (steps) => `Se gana con ${steps} pasos`,
    trophyPrizes: (open, total) => `Tienes ${open} de ${total}. Cada vez que una palabra sube de nivel, das un paso hacia el siguiente.`,
    prizes: (open, total) => `Tienes ${open} de ${total}. Puedes probarte todo y llevar lo que ya ganaste.`,
    families: { label: 'Tipo de retrato', all: 'Todos', people: 'Personas', animals: 'Animales', dreams: 'Personajes' },
    groups: { looks: 'Ideas', face: 'Cara', hair: 'Pelo', extras: 'Accesorios', clothes: 'Ropa', scene: 'Fondo', aura: 'Luces', garland: 'Guirnaldas', trophy: 'Trofeos', sticker: 'Pegatinas' },
    part: {
      skin: 'Piel', face: 'Cara', hair: 'Peinado', hairColor: 'Color de pelo', beard: 'Barba', glasses: 'Gafas', earrings: 'Pendientes', hat: 'En la cabeza',
      clothes: 'Ropa', clothesColor: 'Color de la ropa', scene: 'Fondo', place: 'Lugar pintado', aura: 'Luz', garland: 'Guirnalda', trophy: 'Trofeo', sticker: 'Pegatina',
    },
  },
  he: {
    title: 'דמות', portraits: 'דיוקנאות', maker: 'ליצור דמות', portrait: 'דיוקן', parts: 'חלק בדמות',
    look: 'להתחיל מדמות', use: 'להשתמש בדמות הזאת', wearing: 'זאת הדמות שלך', surprise: 'הפתעה', undo: 'ביטול צעד', clear: 'התמונה או האות הראשונה שלי',
    atLevel: (level) => `רמה ${level}`, opensAt: (level) => `נפתח ברמה ${level}`,
    atSteps: (steps) => `${steps} צעדים`, opensAtSteps: (steps) => `נפתח אחרי ${steps} צעדים`,
    trophyPrizes: (open, total) => `פתוחים ${open} מתוך ${total}. בכל פעם שמילה עולה רמה, מתקדמים צעד אחד לגביע הבא.`,
    prizes: (open, total) => `פתוחים ${open} מתוך ${total}. אפשר למדוד הכול וללבוש את מה שכבר נפתח.`,
    families: { label: 'סוג הדיוקן', all: 'הכול', people: 'אנשים', animals: 'חיות', dreams: 'דמויות' },
    groups: { looks: 'רעיונות', face: 'פנים', hair: 'שיער', extras: 'אביזרים', clothes: 'בגדים', scene: 'רקע', aura: 'אורות', garland: 'זרים', trophy: 'גביעים', sticker: 'מדבקות' },
    part: {
      skin: 'גוון עור', face: 'פנים', hair: 'תסרוקת', hairColor: 'צבע שיער', beard: 'זקן', glasses: 'משקפיים', earrings: 'עגילים', hat: 'על הראש',
      clothes: 'בגדים', clothesColor: 'צבע הבגדים', scene: 'רקע', place: 'מקום מצויר', aura: 'אור', garland: 'זר', trophy: 'גביע', sticker: 'מדבקה',
    },
  },
};

export function avatarStudioCopy(locale: Locale): AvatarStudioCopy {
  return COPY[locale];
}
