// Module: avatar studio copy
// Purpose: Hold the words of the avatar studio in the three interface languages, and which parts belong together.

import type { AvatarPart } from './avatarMaker';
import type { AvatarFamily } from './profileAvatarPresets';
import type { Locale } from './types';

export const PART_GROUPS = {
  hair: ['hair', 'hairColor'],
  face: ['skin', 'face', 'extras'],
  eyes: ['eyes', 'eyeColor', 'brows'],
  mouth: ['mouth', 'beard'],
  glasses: ['glasses', 'hat'],
  clothes: ['clothes', 'clothesColor'],
  scene: ['scene', 'sceneColor'],
} as const satisfies Record<string, readonly AvatarPart[]>;

export type PartGroup = keyof typeof PART_GROUPS;

interface AvatarStudioCopy {
  title: string; portraits: string; maker: string; portrait: string; parts: string;
  use: string; wearing: string; surprise: string; undo: string; clear: string;
  families: Record<AvatarFamily | 'all' | 'label', string>;
  groups: Record<PartGroup, string>;
  part: Record<AvatarPart, string>;
}

const COPY: Record<Locale, AvatarStudioCopy> = {
  en: {
    title: 'Avatar', portraits: 'Portraits', maker: 'Make your own', portrait: 'Portrait', parts: 'Part of the avatar',
    use: 'Use this avatar', wearing: 'This is your avatar', surprise: 'Surprise me', undo: 'Undo', clear: 'Use my photo or initial',
    families: { label: 'Kind of portrait', all: 'All', people: 'People', animals: 'Animals', dreams: 'Characters' },
    groups: { hair: 'Hair', face: 'Face', eyes: 'Eyes', mouth: 'Mouth', glasses: 'Accessories', clothes: 'Clothes', scene: 'Background' },
    part: {
      skin: 'Skin', face: 'Face shape', hair: 'Hairstyle', hairColor: 'Hair colour', eyes: 'Eyes', eyeColor: 'Eye colour', brows: 'Eyebrows',
      mouth: 'Expression', beard: 'Beard', glasses: 'Glasses', hat: 'On the head', extras: 'Details', clothes: 'Clothes',
      clothesColor: 'Clothes colour', scene: 'Scene', sceneColor: 'Scene colour',
    },
  },
  es: {
    title: 'Avatar', portraits: 'Retratos', maker: 'Crear el tuyo', portrait: 'Retrato', parts: 'Parte del avatar',
    use: 'Usar este avatar', wearing: 'Este es tu avatar', surprise: 'Sorpréndeme', undo: 'Deshacer', clear: 'Usar mi foto o inicial',
    families: { label: 'Tipo de retrato', all: 'Todos', people: 'Personas', animals: 'Animales', dreams: 'Personajes' },
    groups: { hair: 'Pelo', face: 'Cara', eyes: 'Ojos', mouth: 'Boca', glasses: 'Accesorios', clothes: 'Ropa', scene: 'Fondo' },
    part: {
      skin: 'Piel', face: 'Forma de la cara', hair: 'Peinado', hairColor: 'Color de pelo', eyes: 'Ojos', eyeColor: 'Color de ojos', brows: 'Cejas',
      mouth: 'Expresión', beard: 'Barba', glasses: 'Gafas', hat: 'En la cabeza', extras: 'Detalles', clothes: 'Ropa',
      clothesColor: 'Color de la ropa', scene: 'Escena', sceneColor: 'Color de la escena',
    },
  },
  he: {
    title: 'דמות', portraits: 'דיוקנאות', maker: 'ליצור דמות', portrait: 'דיוקן', parts: 'חלק בדמות',
    use: 'להשתמש בדמות הזאת', wearing: 'זאת הדמות שלך', surprise: 'הפתעה', undo: 'ביטול צעד', clear: 'התמונה או האות הראשונה שלי',
    families: { label: 'סוג הדיוקן', all: 'הכול', people: 'אנשים', animals: 'חיות', dreams: 'דמויות' },
    groups: { hair: 'שיער', face: 'פנים', eyes: 'עיניים', mouth: 'פה', glasses: 'אביזרים', clothes: 'בגדים', scene: 'רקע' },
    part: {
      skin: 'גוון עור', face: 'צורת הפנים', hair: 'תסרוקת', hairColor: 'צבע שיער', eyes: 'עיניים', eyeColor: 'צבע עיניים', brows: 'גבות',
      mouth: 'הבעה', beard: 'זקן', glasses: 'משקפיים', hat: 'על הראש', extras: 'פרטים', clothes: 'בגדים',
      clothesColor: 'צבע הבגדים', scene: 'סצנה', sceneColor: 'צבע הסצנה',
    },
  },
};

export function avatarStudioCopy(locale: Locale): AvatarStudioCopy {
  return COPY[locale];
}
