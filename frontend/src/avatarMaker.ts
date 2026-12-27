// Module: avatar maker
// Purpose: Build a painted avatar from separate painted pieces, and save it as a short code instead of a picture.
// Notes: The code is one base-36 digit per part after `me-`, which fits the existing avatar field: no upload, no photo, no new
//        column. New options go at the END of a list and new parts at the END of AVATAR_PARTS, or saved avatars change face.
//        Every piece was painted on the same mannequin, so all of them share one 362-pixel square and simply stack.

import { paintedSource } from './visuals/paintedWords';

type Rgb = readonly [number, number, number];

const PIECE_SIZE = 362;
const FOLDER = '/assets/avatars/kit/';

const SKIN: readonly Rgb[] = [[250, 206, 176], [240, 186, 148], [226, 164, 120], [204, 142, 98], [172, 112, 74], [136, 84, 54], [104, 64, 42], [78, 48, 34]];
/** The colour the faces were painted in. */
const PAINTED_SKIN: Rgb = [214, 142, 98];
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
/** Hats that press the hair down, with the line (in piece pixels) above which no hair may show. */
const HAT_BRIM: Readonly<Record<number, number>> = { 1: 92, 2: 129, 3: 134, 4: 140, 9: 133, 10: 125, 11: 146, 12: 143 };
const HEADSCARF = 5;

/** Part name and how many options it has, in recipe order. */
export const AVATAR_PARTS = [
  ['face', 24], ['skin', SKIN.length], ['hair', 25], ['hairColor', HAIR.length], ['beard', 6], ['glasses', 7], ['earrings', 2],
  ['hat', 13], ['clothes', 24], ['clothesColor', CLOTH.length + 1], ['scene', SCENES.length + STUDIO.length],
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

export function encodeAvatar(recipe: AvatarRecipe): string {
  return PREFIX + AVATAR_PARTS.map(([part]) => recipe[part].toString(36)).join('');
}

/** Returns null for anything that is not a complete recipe. */
export function decodeAvatar(id: string | null | undefined): AvatarRecipe | null {
  if (!id?.startsWith(PREFIX) || id.length !== PREFIX.length + AVATAR_PARTS.length) return null;
  const recipe = {} as AvatarRecipe;
  for (const [index, [part, options]] of AVATAR_PARTS.entries()) {
    const value = Number.parseInt(id[PREFIX.length + index]!, 36);
    if (!(value < options)) return null;
    recipe[part] = value;
  }
  return recipe;
}

export function randomAvatar(random: () => number = Math.random): AvatarRecipe {
  const recipe = Object.fromEntries(AVATAR_PARTS.map(([part, options]) => [part, Math.floor(random() * options)])) as AvatarRecipe;
  // A surprise should look like someone, not like everything at once: most faces come without each of the extras.
  for (const part of ['beard', 'glasses', 'earrings', 'hat', 'clothesColor'] as const) if (random() < 0.66) recipe[part] = 0;
  // The second dozen of faces and hairstyles was painted on a broader head; beards were painted for it.
  if (recipe.face < 12) recipe.beard = 0;
  return recipe;
}

const look = (...values: number[]): AvatarRecipe => (
  Object.fromEntries(AVATAR_PARTS.map(([part], index) => [part, values[index]!])) as AvatarRecipe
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
      for (let channel = 0; channel < 3; channel += 1) {
        const old = pixels[at + channel]!;
        const lit = (old / 255) * (color[channel]! / PAINTED_SKIN[channel]!);
        // A soft shoulder instead of a hard limit: light skin keeps its modelling in the highlights.
        const next = 255 * (lit < 0.74 ? lit : 0.74 + 0.26 * Math.tanh((lit - 0.74) / 0.3));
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

async function drawScene(context: CanvasRenderingContext2D, scene: number, size: number): Promise<void> {
  const studio = STUDIO[scene - SCENES.length];
  if (studio) {
    const light = context.createRadialGradient(size * 0.42, size * 0.3, 0, size * 0.5, size * 0.5, size * 0.78);
    light.addColorStop(0, studio[0]);
    light.addColorStop(1, studio[1]);
    context.fillStyle = light;
    context.fillRect(0, 0, size, size);
    return;
  }
  const picture = await loadPicture(paintedSource(SCENES[scene]!, 'small'));
  // Shrinking and enlarging the painting is a blur every browser has: the place stays readable and the face leads.
  const [small, brush] = canvasOf(30);
  const side = Math.min(picture.naturalWidth, picture.naturalHeight);
  brush.drawImage(picture, (picture.naturalWidth - side) / 2, 0, side, side, 0, 0, 30, 30);
  context.drawImage(small, 0, 0, size, size);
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
  for (const part of [face, clothes, beard, earrings]) if (part) context.drawImage(part, 0, 0);
  if (hair) {
    const brim = (HAT_BRIM[recipe.hat] ?? 0) * unit;
    context.save();
    context.beginPath();
    context.rect(0, brim, size, size);
    context.clip();
    // The same hair, darker and a little lower, is the shadow it casts on the forehead.
    const [shadow, brush] = canvasOf(size);
    brush.drawImage(hair, 0, 0);
    brush.globalCompositeOperation = 'source-atop';
    brush.fillStyle = 'rgb(0 0 0 / .5)';
    brush.fillRect(0, 0, size, size);
    const depth = 130 * unit;
    context.drawImage(shadow, 0, 0, size, depth, 0, 9 * unit, size, depth);
    context.drawImage(hair, 0, 0);
    context.restore();
  }
  for (const part of [glasses, hat]) if (part) context.drawImage(part, 0, 0);
}

/** Draws a small avatar straight into a tile. `current` says whether the tile still wants this one when it is ready. */
export async function paintAvatar(target: HTMLCanvasElement, recipe: AvatarRecipe, current: () => boolean): Promise<void> {
  const size = target.width;
  const [canvas, context] = canvasOf(size);
  await drawScene(context, recipe.scene, size);
  await drawFigure(context, recipe, size);
  if (current()) target.getContext('2d')?.drawImage(canvas, 0, 0);
}

/** Draws the whole avatar, or only its scene or figure, and returns an address any `<img>` can show. */
export function composeAvatar(recipe: AvatarRecipe, size = PIECE_SIZE, only?: 'scene' | 'figure'): Promise<string> {
  const key = `${encodeAvatar(recipe)}@${size}${only ?? ''}`;
  let url = finished.get(key);
  if (!url) {
    url = (async () => {
      const [canvas, context] = canvasOf(size);
      if (only !== 'figure') await drawScene(context, recipe.scene, size);
      if (only !== 'scene') await drawFigure(context, recipe, size);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.92));
      if (!blob) throw new Error('The avatar could not be drawn');
      return URL.createObjectURL(blob);
    })();
    url.catch(() => finished.delete(key));
    finished.set(key, url);
  }
  return url;
}
