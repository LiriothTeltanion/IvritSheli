// Module: avatar maker
// Purpose: Build a painted avatar from separate painted pieces, and save it as a short code instead of a picture.
// Notes: The code is one base-36 digit per part after `me-`, which fits the existing avatar field: no upload, no photo, no new
//        column. New options go at the END of a list and new parts at the END of AVATAR_PARTS, or saved avatars change face.
//        Every piece was painted on the same mannequin, so all of them share one 362-pixel square and simply stack.

import { AURAS, drawAura } from './avatarAuras';
import { paintedSource } from './visuals/paintedWords';

type Rgb = readonly [number, number, number];

const PIECE_SIZE = 362;
const FOLDER = '/assets/avatars/kit/';

const SKIN: readonly Rgb[] = [[250, 206, 176], [240, 186, 148], [226, 164, 120], [204, 142, 98], [176, 114, 76], [146, 92, 60], [120, 75, 51], [97, 61, 45]];
/** The colour the faces were painted in. */
const PAINTED_SKIN: Rgb = [214, 142, 98];
const SHEEN: Rgb = [92, 74, 62];
const HAIR: readonly Rgb[] = [[28, 22, 26], [62, 38, 24], [112, 68, 38], [166, 104, 50], [222, 172, 84], [242, 222, 174], [182, 70, 38], [142, 146, 158], [238, 240, 246], [32, 178, 164], [226, 86, 156], [110, 92, 214]];
const CLOTH: readonly Rgb[] = [[31, 143, 134], [217, 89, 59], [232, 169, 58], [52, 89, 168], [122, 63, 143], [47, 107, 69], [241, 236, 225], [44, 52, 64], [194, 58, 94], [95, 183, 212]];
const SCENES = [
  'nature.desert', 'places.sea', 'nature.forest', 'places.tel_aviv', 'places.jerusalem', 'weather.sky', 'nature.flower', 'time.evening',
  'home.room', 'services.library', 'nature.mountain', 'places.beach', 'nature.garden', 'places.haifa', 'food.coffee', 'nature.stream',
] as const;
const STUDIO: ReadonlyArray<readonly [string, string]> = [
  ['#7fe3d4', '#0e6b74'], ['#ffd58a', '#d9583b'], ['#a9c8ff', '#3459a8'], ['#f7b5cf', '#8b3f8f'],
  ['#c8eaa1', '#2f6b45'], ['#8f7bff', '#1b1450'], ['#ff8fb1', '#33115c'], ['#e9eef3', '#7b8da0'],
];
/** Painted places earned by level. They stay sharper than the first ones, because they are the prize. */
const BACKDROPS = [
  'weather.sun', 'transport.train', 'nature.nature', 'places.city', 'weather.rain', 'home.kitchen',
  'time.morning', 'nature.tree', 'weather.winter', 'places.beer_sheva', 'transport.street', 'places.park',
] as const;
/** Twenty-four more painted places, kept in a digit of their own because the background digit is full. */
const PLACES = [
  'nature.field', 'home.window', 'transport.bicycle', 'food.restaurant', 'places.school', 'weather.cloud', 'home.house', 'transport.station',
  'places.hotel', 'nature.bird', 'food.bread', 'weather.umbrella', 'home.door', 'places.synagogue', 'transport.bus', 'services.supermarket',
  'weather.summer', 'food.tea', 'time.day', 'transport.map', 'weather.wind', 'services.post_office', 'home.bed', 'places.israel',
] as const;
/** Hats that press the hair down, with the line (in piece pixels) above which no hair may show. */
const HAT_BRIM: Readonly<Record<number, number>> = { 2: 129, 3: 134, 4: 140, 9: 133, 10: 125, 11: 146, 12: 143, 13: 156, 14: 142, 15: 136, 16: 152, 17: 137, 18: 146, 19: 138, 22: 136, 23: 146, 24: 136 };
const HEADSCARF = 5;
const KIPPAH = 1;
/** Where the top of the head is under each hairstyle (in piece pixels), leaving buns out. The kippah rests there. */
const HAIR_CROWN = [59, 26, 16, 22, 29, 12, 12, 24, 14, 50, 21, 16, 14, 8, 14, 7, 6, 52, 6, 8, 6, 12, 14, 24, 12] as const;
/** Short hairstyles end above every brim. Under a hat they sit this much lower, so the person does not look bald. */
const SHORT_HAIR: ReadonlySet<number> = new Set([1, 2, 3, 4, 8, 9, 11]);
const PRESSED = 30;
/** Faces wider than the mannequin, and how much wider their hair, hat and beard have to be. */
const FACE_WIDTH: Readonly<Record<number, number>> = { 3: 1.02, 6: 1.02, 15: 1.045, 17: 1.03, 18: 1.06 };

/** Part name and how many options it has, in recipe order. */
export const AVATAR_PARTS = [
  ['face', 24], ['skin', SKIN.length], ['hair', 25], ['hairColor', HAIR.length], ['beard', 6], ['glasses', 13], ['earrings', 8],
  ['hat', 25], ['clothes', 24], ['clothesColor', CLOTH.length + 1], ['scene', SCENES.length + STUDIO.length + BACKDROPS.length],
  ['sticker', 36], ['aura', AURAS + 1], ['garland', 13], ['trophy', 25], ['place', PLACES.length + 1],
] as const;

export type AvatarPart = (typeof AVATAR_PARTS)[number][0];
export type AvatarRecipe = Record<AvatarPart, number>;

const css = ([r, g, b]: Rgb): string => `rgb(${r} ${g} ${b})`;

/** Parts chosen by colour, with the swatch each option shows. The first clothes option keeps the painted colours. */
export const PART_COLORS: Partial<Record<AvatarPart, readonly string[]>> = {
  skin: SKIN.map(css),
  hairColor: HAIR.map(css),
  clothesColor: ['conic-gradient(#d9583b, #e8a93a, #2f6b45, #3459a8, #7a3f8f, #d9583b)', ...CLOTH.map(css)],
};

const PREFIX = 'me-';
/** How many parts a saved code can have: before stickers, before trophies, and today. Missing parts are not worn. */
const SAVED_LENGTHS: readonly number[] = [11, 13, AVATAR_PARTS.length];

const steps = (from: number, to: number, by: number): number[] => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, index) => from + index * by);

interface Extra { part: AvatarPart; first: number; levels: readonly number[] }

/** What each kind of reward opens: its part, the option that is its first prize, and one level per prize. The server holds
 *  the same table in `rewards.py` and has the last word. */
const EXTRAS: Readonly<Record<string, Extra>> = {
  glasses: { part: 'glasses', first: 7, levels: steps(7, 87, 16) },
  earring: { part: 'earrings', first: 2, levels: steps(15, 95, 16) },
  hat: { part: 'hat', first: 13, levels: steps(3, 91, 8) },
  backdrop: { part: 'scene', first: SCENES.length + STUDIO.length, levels: steps(8, 96, 8) },
  sticker: { part: 'sticker', first: 1, levels: [1, 1, ...steps(4, 88, 4), ...steps(6, 78, 8), 94] },
  aura: { part: 'aura', first: 1, levels: [1, ...steps(9, 99, 9), ...steps(5, 93, 8)] },
  garland: { part: 'garland', first: 1, levels: steps(2, 90, 8) },
  place: { part: 'place', first: 1, levels: steps(4, 96, 4) },
};
/** Word steps that win each trophy. A step is one level gained by any word. */
export const TROPHY_STEPS: readonly number[] = [
  3, 10, 20, 35, 50, 70, 95, 125, 160, 200, 250, 300, 360, 430, 500, 600, 700, 850, 1000, 1200, 1450, 1700, 2050, 2400,
];

/** The level that opens an option, or 1 when it is open to everyone. */
export function optionLevel(part: AvatarPart, option: number): number {
  const extra = Object.values(EXTRAS).find((item) => item.part === part);
  return extra?.levels[option - extra.first] ?? 1;
}

/** The word steps an option asks for. Only trophies ask for any. */
export function optionSteps(part: AvatarPart, option: number): number {
  return part === 'trophy' ? TROPHY_STEPS[option - 1] ?? 0 : 0;
}

/** The level a whole avatar needs: that of its most valuable option. */
export function avatarLevel(recipe: AvatarRecipe): number {
  return Math.max(...AVATAR_PARTS.map(([part]) => optionLevel(part, recipe[part])));
}

/** The option behind a reward id such as `sticker-03` or `trophy-01`. */
export function extraReward(id: string): { part: AvatarPart; option: number } | undefined {
  const [, kind = '', number] = /^([a-z]+)-(\d{2})$/.exec(id) ?? [];
  if (kind === 'trophy') return { part: 'trophy', option: Number(number) };
  const extra = EXTRAS[kind];
  return extra && { part: extra.part, option: extra.first + Number(number) - 1 };
}

export function encodeAvatar(recipe: AvatarRecipe): string {
  return PREFIX + AVATAR_PARTS.map(([part]) => recipe[part].toString(36)).join('');
}

/** Returns null for anything that is not a complete recipe. */
export function decodeAvatar(id: string | null | undefined): AvatarRecipe | null {
  const length = (id?.length ?? 0) - PREFIX.length;
  if (!id?.startsWith(PREFIX) || !SAVED_LENGTHS.includes(length)) return null;
  const recipe = {} as AvatarRecipe;
  for (const [index, [part, options]] of AVATAR_PARTS.entries()) {
    const value = Number.parseInt(id[PREFIX.length + index] ?? '0', 36);
    if (!(value < options)) return null;
    recipe[part] = value;
  }
  return recipe;
}

export function randomAvatar(random: () => number = Math.random, level = 1): AvatarRecipe {
  const recipe = Object.fromEntries(AVATAR_PARTS.map(([part, options]) => [part, Math.floor(random() * options)])) as AvatarRecipe;
  // A surprise should look like someone, not like everything at once: most faces come without each of the extras.
  for (const part of ['beard', 'glasses', 'earrings', 'hat', 'clothesColor', 'sticker', 'aura', 'garland', 'place'] as const) if (random() < 0.66) recipe[part] = 0;
  // The second dozen of faces and hairstyles was painted on a broader head; beards were painted for it.
  if (recipe.face < 12) recipe.beard = 0;
  // A surprise can be worn at once, so it never uses something the learner has not reached. Trophies are never random.
  recipe.trophy = 0;
  for (const { part } of Object.values(EXTRAS)) {
    while (optionLevel(part, recipe[part]) > level) recipe[part] = Math.floor(recipe[part] / 2);
  }
  return recipe;
}

const look = (...values: number[]): AvatarRecipe => (
  Object.fromEntries(AVATAR_PARTS.map(([part], index) => [part, values[index] ?? 0])) as AvatarRecipe
);

/** Twelve characters to start from: face, skin, hair, hair colour, beard, glasses, earrings, hat, clothes, colour, scene. */
export const AVATAR_LOOKS: readonly AvatarRecipe[] = [
  look(13, 2, 2, 1, 0, 0, 0, 0, 1, 1, 0),
  look(1, 3, 13, 1, 0, 0, 1, 0, 8, 0, 4),
  look(14, 1, 5, 2, 2, 0, 0, 0, 12, 0, 21),
  look(7, 0, 15, 3, 0, 1, 0, 3, 20, 0, 11),
  look(23, 4, 3, 0, 1, 0, 0, 0, 13, 0, 14),
  look(5, 5, 22, 0, 0, 2, 0, 0, 14, 0, 9),
  look(22, 2, 7, 6, 3, 0, 0, 0, 17, 0, 10),
  look(10, 1, 23, 11, 0, 6, 1, 0, 21, 0, 22),
  look(15, 2, 0, 8, 3, 0, 0, 11, 4, 9, 7),
  look(2, 3, 0, 1, 0, 0, 0, 5, 6, 2, 4),
  look(17, 6, 6, 0, 0, 0, 0, 6, 23, 0, 3),
  look(9, 1, 20, 4, 0, 0, 0, 7, 2, 0, 12),
];

/** How one layer is coloured, as plain numbers so it can be tested without a canvas. */
export type Paint = { kind: 'skin' | 'hair' | 'cloth'; color: Rgb };

const ramp = (value: number, from: number, to: number): number => Math.min(1, Math.max(0, (value - from) / (to - from)));

/** Recolour RGBA pixels in place. Eyes and teeth keep their colour because they have almost no saturation. */
export function paintPixels(pixels: Uint8ClampedArray, { kind, color }: Paint): void {
  for (let at = 0; at < pixels.length; at += 4) {
    if (pixels[at + 3] === 0) continue;
    const r = pixels[at]!;
    const g = pixels[at + 1]!;
    const b = pixels[at + 2]!;
    const top = Math.max(r, g, b);
    const saturation = top ? (top - Math.min(r, g, b)) / top : 0;
    if (kind === 'skin') {
      const weight = r > b ? ramp(saturation, 0.16, 0.34) : 0;
      if (!weight) continue;
      const sheen = ramp((r * 0.3 + g * 0.59 + b * 0.11) / 255, 0.6, 0.95) * ramp(color[0], 190, 90);
      for (let channel = 0; channel < 3; channel += 1) {
        const old = pixels[at + channel]!;
        const lit = (old / 255) * (color[channel]! / PAINTED_SKIN[channel]!);
        // A soft shoulder instead of a hard limit: light skin keeps its modelling in the highlights.
        // Dark skin gets its light back as a soft sheen, or the nose and cheeks would disappear.
        const next = 255 * (lit < 0.74 ? lit : 0.74 + 0.26 * Math.tanh((lit - 0.74) / 0.3)) + sheen * SHEEN[channel]!;
        pixels[at + channel] = old + (next - old) * weight;
      }
      continue;
    }
    const weight = kind === 'hair' ? 1 : 1 - ramp(saturation, 0.16, 0.3);
    if (!weight) continue;
    const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255 / (kind === 'hair' ? 0.42 : 0.66);
    for (let channel = 0; channel < 3; channel += 1) {
      const target = color[channel]!;
      const next = light < 1 ? target * light : target + (255 - target) * Math.min(1, (light - 1) / 1.4) * 0.75;
      const old = pixels[at + channel]!;
      pixels[at + channel] = old + (next - old) * weight;
    }
  }
}

const pictures = new Map<string, Promise<HTMLImageElement>>();
const layers = new Map<string, Promise<HTMLCanvasElement>>();
const finished = new Map<string, Promise<string>>();

function loadPicture(source: string): Promise<HTMLImageElement> {
  let picture = pictures.get(source);
  if (!picture) {
    picture = new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => { pictures.delete(source); reject(new Error(`Avatar piece unavailable: ${source}`)); };
      image.src = source;
    });
    pictures.set(source, picture);
  }
  return picture;
}

function canvasOf(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas is unavailable');
  context.imageSmoothingQuality = 'high';
  return [canvas, context];
}

/** One recoloured piece. Kept, because trying twenty hats redraws the same face twenty times. */
function layer(name: string, size: number, paint?: Paint): Promise<HTMLCanvasElement> {
  const key = `${name}@${size}:${paint ? `${paint.kind}${paint.color.join()}` : ''}`;
  let made = layers.get(key);
  if (!made) {
    made = loadPicture(`${FOLDER}${name}.webp`).then((picture) => {
      const [canvas, context] = canvasOf(size);
      context.drawImage(picture, 0, 0, size, size);
      if (paint) {
        const image = context.getImageData(0, 0, size, size);
        paintPixels(image.data, paint);
        context.putImageData(image, 0, 0);
      }
      return canvas;
    });
    made.catch(() => layers.delete(key));
    if (layers.size > 260) layers.delete(layers.keys().next().value!);
    layers.set(key, made);
  }
  return made;
}

const piece = (kind: string, index: number): string => `${kind}-${String(index).padStart(2, '0')}`;

async function drawScene(context: CanvasRenderingContext2D, { scene, place }: AvatarRecipe, size: number): Promise<void> {
  const studio = place ? undefined : STUDIO[scene - SCENES.length];
  if (studio) {
    const light = context.createRadialGradient(size * 0.42, size * 0.3, 0, size * 0.5, size * 0.5, size * 0.78);
    light.addColorStop(0, studio[0]);
    light.addColorStop(1, studio[1]);
    context.fillStyle = light;
    context.fillRect(0, 0, size, size);
    return;
  }
  const earned = PLACES[place - 1] ?? BACKDROPS[scene - SCENES.length - STUDIO.length];
  const picture = await loadPicture(paintedSource(earned ?? SCENES[scene]!, 'small'));
  // Shrinking and enlarging the painting is a blur every browser has: the place stays readable and the face leads.
  const detail = earned ? 84 : 30;
  const [small, brush] = canvasOf(detail);
  const side = Math.min(picture.naturalWidth, picture.naturalHeight);
  brush.drawImage(picture, (picture.naturalWidth - side) / 2, 0, side, side, 0, 0, detail, detail);
  context.drawImage(small, 0, 0, size, size);
}

/** A soft shadow in piece pixels: how far down it falls, how blurred it is and how dark. */
interface Shadow { drop: number; blur: number; strength: number }

/** Paints only the shadow of a piece, and only over what is already painted. The piece itself is drawn outside the canvas. */
function castShadow(brush: CanvasRenderingContext2D, part: HTMLCanvasElement, { drop, blur, strength }: Shadow, unit: number, x: number, y: number, across: number, down: number): void {
  const away = brush.canvas.width * 2;
  brush.save();
  brush.globalCompositeOperation = 'source-atop';
  brush.shadowColor = `rgb(44 16 12 / ${strength})`;
  brush.shadowBlur = blur * unit;
  brush.shadowOffsetX = away;
  brush.shadowOffsetY = drop * unit;
  brush.drawImage(part, x - away, y, across, down);
  brush.restore();
}

async function drawFigure(context: CanvasRenderingContext2D, recipe: AvatarRecipe, size: number): Promise<void> {
  const unit = size / PIECE_SIZE;
  const hairPaint: Paint = { kind: 'hair', color: HAIR[recipe.hairColor]! };
  const cloth = recipe.clothesColor ? { kind: 'cloth' as const, color: CLOTH[recipe.clothesColor - 1]! } : undefined;
  const bare = recipe.hair === 0 || recipe.hat === HEADSCARF;
  const none = Promise.resolve(null);
  const [face, clothes, beard, earrings, hair, glasses, hat] = await Promise.all([
    layer(piece('face', recipe.face + 1), size, { kind: 'skin', color: SKIN[recipe.skin]! }),
    layer(piece('clothes', recipe.clothes + 1), size, cloth),
    recipe.beard ? layer(piece('beard', recipe.beard), size, hairPaint) : none,
    recipe.earrings ? layer(piece('earrings', recipe.earrings), size) : none,
    bare ? none : layer(piece('hair', recipe.hair), size, hairPaint),
    recipe.glasses ? layer(piece('glasses', recipe.glasses), size) : none,
    recipe.hat ? layer(piece('hat', recipe.hat), size) : none,
  ]);
  // The person is built alone, so each piece can cast its shadow on the pieces below it and never on the place behind.
  const [person, brush] = canvasOf(size);
  const width = size * (FACE_WIDTH[recipe.face] ?? 1);
  const left = (size - width) / 2;
  // The same shadow hides far more on dark skin, so there it is lighter.
  const depth = ramp(SKIN[recipe.skin]![0], 40, 190);
  const soften = ({ drop, blur, strength }: Shadow): Shadow => ({ drop, blur, strength: strength * depth });
  /** Lays a piece over the person with the soft shadow it would cast there. */
  const wear = (part: HTMLCanvasElement, shadow: Shadow, x = 0, y = 0, across = size, down = size): void => {
    castShadow(brush, part, soften(shadow), unit, x, y, across, down);
    brush.drawImage(part, x, y, across, down);
  };
  // A little more forehead under the hair, so no line of background shows between the two.
  if (hair) for (const rise of [20, 9]) brush.drawImage(face, size * 0.27, 0, size * 0.46, size * 0.4, size * 0.27, -rise * unit, size * 0.46, size * 0.4);
  brush.drawImage(face, 0, 0);
  // The head shades the neck, and the collar shades it from the other side.
  const neck = brush.createLinearGradient(0, 262 * unit, 0, 330 * unit);
  neck.addColorStop(0, 'rgb(44 16 12 / 0)');
  neck.addColorStop(0.35, `rgb(44 16 12 / ${0.26 * depth})`);
  neck.addColorStop(1, `rgb(44 16 12 / ${0.06 * depth})`);
  brush.save();
  brush.globalCompositeOperation = 'source-atop';
  brush.fillStyle = neck;
  brush.fillRect(0, 0, size, size);
  brush.restore();
  wear(clothes, { drop: -4, blur: 16, strength: 0.6 });
  if (beard) wear(beard, { drop: 3, blur: 7, strength: 0.3 }, left, 0, width);
  if (earrings) wear(earrings, { drop: 4, blur: 5, strength: 0.38 }, left, 0, width);
  if (hair) {
    const brim = (HAT_BRIM[recipe.hat] ?? 0) * unit;
    const lower = brim && SHORT_HAIR.has(recipe.hair) ? PRESSED * unit : 0;
    brush.save();
    if (lower) {
      brush.beginPath();
      brush.rect(size * 0.2, brim, size * 0.6, size);
      brush.clip();
    } else if (brim) {
      // Hair leaves a hat at the brim and falls away on both sides, so long hair never ends in a straight cut.
      brush.beginPath();
      brush.moveTo(0, size);
      brush.bezierCurveTo(0, brim + 150 * unit, size * 0.05, brim + 14 * unit, size * 0.25, brim);
      brush.lineTo(size * 0.75, brim);
      brush.bezierCurveTo(size * 0.95, brim + 14 * unit, size, brim + 150 * unit, size, size);
      brush.clip();
    }
    // Hair closes in on the face and the neck, so both get darker towards it.
    castShadow(brush, hair, soften({ drop: 6, blur: 46, strength: 0.62 }), unit, left, lower, width, size);
    wear(hair, { drop: 7, blur: 14, strength: 0.66 }, left, lower, width);
    brush.restore();
  }
  if (glasses) wear(glasses, { drop: 7, blur: 8, strength: 0.6 }, left, 0, width);
  if (hat && recipe.hat === KIPPAH) {
    // A kippah rests on the crown, over the hair, whatever the hairstyle.
    const across = width * (hair ? 0.8 : 0.94);
    const down = size * (hair ? 0.8 : 0.94);
    const top = HAIR_CROWN[bare ? 0 : recipe.hair]! - (hair ? 5 : 1);
    wear(hat, { drop: 4, blur: 7, strength: 0.5 }, (size - across) / 2, (top - 59 * (down / size)) * unit, across, down);
  } else if (hat) wear(hat, { drop: 13, blur: 26, strength: 0.86 }, left, 0, width);
  context.save();
  context.shadowColor = 'rgb(8 14 24 / .34)';
  context.shadowBlur = 16 * unit;
  context.shadowOffsetY = 4 * unit;
  context.drawImage(person, 0, 0);
  context.restore();
}

/** One small prize on a shoulder, inside the circle every frame cuts and clear of the level medal. */
async function drawPrize(context: CanvasRenderingContext2D, name: string, size: number, { x, y, side, turn }: { x: number; y: number; side: number; turn: number }): Promise<void> {
  const width = size * side;
  const picture = await layer(name, Math.round(width));
  context.save();
  context.translate(size * x, size * y);
  context.rotate(turn);
  context.shadowColor = 'rgb(0 0 0 / .42)';
  context.shadowBlur = size * 0.022;
  context.shadowOffsetY = size * 0.012;
  context.drawImage(picture, -width / 2, -width / 2, width, width);
  context.restore();
}

/** The garland hangs behind the person, as wide as the circle every frame cuts. */
async function drawGarland(context: CanvasRenderingContext2D, garland: number, size: number): Promise<void> {
  const picture = await layer(piece('garland', garland), size);
  context.save();
  context.shadowColor = 'rgb(0 0 0 / .5)';
  context.shadowBlur = size * 0.03;
  context.drawImage(picture, size * 0.015, size * 0.015, size * 0.97, size * 0.97);
  context.restore();
}

export type AvatarLayer = 'scene' | 'aura' | 'garland' | 'figure' | 'trophy' | 'sticker';

async function drawLayers(context: CanvasRenderingContext2D, recipe: AvatarRecipe, size: number, only?: AvatarLayer): Promise<void> {
  const wants = (name: AvatarLayer): boolean => !only || only === name;
  if (wants('scene')) await drawScene(context, recipe, size);
  if (wants('aura')) drawAura(context, recipe.aura, size);
  if (wants('garland') && recipe.garland) await drawGarland(context, recipe.garland, size);
  if (wants('figure')) await drawFigure(context, recipe, size);
  if (wants('trophy') && recipe.trophy) await drawPrize(context, piece('trophy', recipe.trophy), size, { x: 0.23, y: 0.72, side: 0.37, turn: -0.05 });
  if (wants('sticker') && recipe.sticker) await drawPrize(context, piece('sticker', recipe.sticker), size, { x: 0.765, y: 0.725, side: 0.34, turn: 0.13 });
}

/** Draws a small avatar straight into a tile. `current` says whether the tile still wants this one when it is ready. */
export async function paintAvatar(target: HTMLCanvasElement, recipe: AvatarRecipe, current: () => boolean): Promise<void> {
  const size = target.width;
  const [canvas, context] = canvasOf(size);
  await drawLayers(context, recipe, size);
  if (current()) target.getContext('2d')?.drawImage(canvas, 0, 0);
}

/** Draws the whole avatar, or only one of its layers, and returns an address any `<img>` can show. */
export function composeAvatar(recipe: AvatarRecipe, size = PIECE_SIZE, only?: AvatarLayer): Promise<string> {
  const key = `${encodeAvatar(recipe)}@${size}${only ?? ''}`;
  let url = finished.get(key);
  if (!url) {
    url = (async () => {
      const [canvas, context] = canvasOf(size);
      await drawLayers(context, recipe, size, only);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.92));
      if (!blob) throw new Error('The avatar could not be drawn');
      return URL.createObjectURL(blob);
    })();
    url.catch(() => finished.delete(key));
    finished.set(key, url);
  }
  return url;
}
