// Module: avatar maker
// Purpose: Draw a learner's own avatar from a short recipe, so it can be saved, shared between devices and shown as a picture.
// Notes: The recipe is one base-36 digit per part after `make-`, which fits the existing avatar field: no upload, no photo and no
//        new column. New options go at the END of a list and new parts at the END of AVATAR_PARTS, or saved avatars change face.
//        Movement ends by itself within five seconds and stops with reduced motion.

const SKIN = ['#fbdcc4', '#f3c6a5', '#e3a880', '#cf8d62', '#b0714a', '#8d5636', '#6b3f28', '#4b2b1d'];
const HAIR = ['#17131a', '#3a2419', '#6a4024', '#a0642f', '#d9a441', '#efd9a0', '#b8482a', '#8b8f9a', '#eceef2', '#1fb6a6', '#e0559a', '#6b5bd6'];
const CLOTH = ['#1f8f86', '#d9583b', '#e8a93a', '#3459a8', '#7a3f8f', '#2f6b45', '#f1ece1', '#20262e', '#c23a5e', '#5fb7d4'];
const EYES = ['#3b2415', '#6b4423', '#4c7a45', '#3a6ea5', '#5d6b78', '#c48a2a'];
const SKY: ReadonlyArray<readonly [string, string]> = [
  ['#7fe3d4', '#0e6b74'], ['#ffd58a', '#d9583b'], ['#a9c8ff', '#3459a8'], ['#f7b5cf', '#8b3f8f'], ['#c8eaa1', '#2f6b45'],
  ['#ffe9bd', '#c98a4b'], ['#8f7bff', '#1b1450'], ['#ff8fb1', '#33115c'], ['#dfe7ee', '#6c7f92'], ['#ffc4a1', '#1f8f86'],
];

/** Part name and how many options it has, in recipe order. */
export const AVATAR_PARTS = [
  ['skin', SKIN.length], ['face', 3], ['hair', 16], ['hairColor', HAIR.length], ['eyes', 6], ['eyeColor', EYES.length],
  ['brows', 4], ['mouth', 6], ['beard', 6], ['glasses', 6], ['hat', 10], ['extras', 6], ['clothes', 9],
  ['clothesColor', CLOTH.length], ['scene', 8], ['sceneColor', SKY.length],
] as const;

export type AvatarPart = (typeof AVATAR_PARTS)[number][0];
export type AvatarRecipe = Record<AvatarPart, number>;

/** Parts chosen by colour, with the swatch each option shows. */
export const PART_COLORS: Partial<Record<AvatarPart, readonly string[]>> = {
  skin: SKIN, hairColor: HAIR, eyeColor: EYES, clothesColor: CLOTH,
  sceneColor: SKY.map(([light, deep]) => `linear-gradient(145deg, ${light}, ${deep})`),
};

const PREFIX = 'make-';

export function encodeAvatar(recipe: AvatarRecipe): string {
  return PREFIX + AVATAR_PARTS.map(([part]) => recipe[part].toString(36)).join('');
}

/** Returns null for anything that is not a complete, drawable recipe. */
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
  // Most faces have no beard, glasses, hat or extra: a surprise should look like someone, not like everything at once.
  for (const part of ['beard', 'glasses', 'hat', 'extras'] as const) if (random() < 0.62) recipe[part] = 0;
  return recipe;
}

/** Mix a hex colour with black (negative) or white (positive). */
function shade(hex: string, amount: number): string {
  const target = amount < 0 ? 0 : 255;
  const mix = [1, 3, 5].map((at) => {
    const channel = Number.parseInt(hex.slice(at, at + 2), 16);
    return Math.round(channel + (target - channel) * Math.abs(amount)).toString(16).padStart(2, '0');
  });
  return `#${mix.join('')}`;
}

const FACES = [
  'M80 100C80 71 96 57 120 57s40 14 40 43c0 33-18 59-40 59s-40-26-40-59Z',
  'M78 102C78 73 95 57 120 57s42 16 42 45c0 34-18 54-42 54s-42-20-42-54Z',
  'M80 98C80 71 96 57 120 57s40 14 40 41l-2 28c-2 20-18 33-38 33s-36-13-38-33Z',
];

const CAP = 'M75 112C67 66 88 42 120 42s53 24 45 70c-3-12-7-22-14-30-20 6-42 6-62 0-7 8-11 18-14 30Z';
const PARTED = 'M73 128C65 70 86 41 120 41s55 29 47 87c-3-27-17-50-47-65-30 15-44 38-47 65Z';

/** Hair behind the shoulders, hair over the forehead, and hair that falls in front of the clothes. */
function hair(style: number, fill: string, dark: string, light: string): { back: string; front: string; over: string } {
  const p = (d: string, color = fill): string => `<path d="${d}" fill="${color}"/>`;
  const strand = (d: string, width = 2.4, color = light): string => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity=".55"/>`;
  const curls = (points: ReadonlyArray<readonly [number, number, number]>): string => points.map(([x, y, r], index) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${index % 2 ? fill : shade(fill, -0.12)}"/><path d="M${x - r * 0.45} ${y - r * 0.2}a${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.8}-${r * 0.25}" fill="none" stroke="${light}" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>`).join('');
  const shine = strand('M92 62c8-8 20-12 34-11', 4);
  switch (style) {
    case 1: return { back: '', front: p(CAP) + shine + strand('M150 70c4 6 7 13 8 20'), over: '' };
    case 2: return { back: '', front: p('M76 110C68 62 92 40 124 40c32 0 50 26 40 70-3-14-8-25-17-33-18 4-34 0-43-10-4 14-20 20-28 43Z') + shine + strand('M106 64c10 8 24 11 38 9'), over: '' };
    case 3: return { back: '', front: p('M77 106c-3-22 2-38 13-46-1-20 34-34 62-18 15 9 18 38 12 64-3-13-8-22-15-28-20-3-40 1-56-3-8 8-13 18-16 31Z') + strand('M98 54c14-12 32-15 48-8', 4) + strand('M100 64c14-8 30-10 46-5'), over: '' };
    case 4: return { back: '', front: curls([[82, 88, 11], [84, 72, 12], [94, 59, 13], [108, 50, 14], [124, 47, 14], [140, 51, 14], [152, 62, 13], [158, 77, 12], [159, 91, 10], [104, 66, 11], [120, 63, 12], [137, 66, 11]]), over: '' };
    case 5: return { back: curls([[68, 118, 18], [60, 94, 21], [66, 68, 23], [84, 46, 24], [108, 34, 25], [134, 34, 25], [157, 47, 24], [174, 69, 23], [180, 95, 21], [172, 118, 18], [120, 60, 40]]), front: p('M79 100C76 66 96 52 120 52s44 14 41 48c-5-15-10-22-18-26-16 4-32 4-46 0-8 4-13 11-18 26Z'), over: '' };
    case 6: return { back: p('M68 156C54 92 70 40 120 40s66 52 52 116c-10 9-22 6-26-3H94c-4 9-16 12-26 3Z', dark), front: p('M70 126C62 70 84 41 120 41s58 29 50 85c-7-6-9-22-15-37-20 6-48 5-69-3-8 13-9 30-16 40Z') + shine + strand('M160 92c4 10 5 20 5 30'), over: '' };
    case 7: return { back: p('M62 222C50 150 50 40 120 40s70 110 58 182c-14 8-30 4-34-8H96c-4 12-20 16-34 8Z', dark), front: p(PARTED) + strand('M118 50c-22 10-35 32-39 62', 3) + strand('M124 50c22 10 35 32 39 62', 3), over: p('M74 116c-6 28-14 66-8 100 10 6 20 2 22-8-4-28-10-56-10-92Z') + p('M166 116c6 28 14 66 8 100-10 6-20 2-22-8 4-28 10-56 10-92Z') + strand('M76 140c-3 22-5 42-3 62') + strand('M164 140c3 22 5 42 3 62') };
    case 8: return { back: p('M58 206c-12-14 2-26-4-42-7-18 8-28 6-46C58 72 80 38 120 38s62 34 60 80c-2 18 13 28 6 46-6 16 8 28-4 42-12 12-28 6-32-8H90c-4 14-20 20-32 8Z', dark), front: p('M71 128C60 72 84 40 122 40c36 0 58 32 47 88-2-26-10-40-22-52-18 2-32-2-40-10-6 18-30 26-36 62Z') + shine + strand('M108 62c10 9 24 13 38 12'), over: p('M73 118c-14 18 2 30-8 48-9 16 6 26-2 42 14 6 26-4 22-20-4-14 6-22 0-36-4-10 0-22-12-34Z') + p('M167 118c14 18-2 30 8 48 9 16-6 26 2 42-14 6-26-4-22-20 4-14-6-22 0-36 4-10 0-22 12-34Z') };
    case 9: return { back: `<circle cx="120" cy="34" r="20" fill="${dark}"/><path d="M106 30c6-8 20-10 28-2M104 38c10 6 24 6 32 0" fill="none" stroke="${light}" stroke-width="2.4" opacity=".5" stroke-linecap="round"/>`, front: p(CAP) + strand('M88 78c6-14 18-24 30-28') + strand('M152 78c-6-14-18-24-30-28'), over: '' };
    case 10: return { back: p('M150 52c34-6 50 22 42 58-4 20 4 36-8 56-14 6-22-4-20-18 2-20-2-40-6-60Z', dark) + strand('M168 66c12 18 12 44 9 78', 3), front: p('M75 112C67 66 88 41 121 41c34 0 52 25 44 71-4-14-10-26-20-34-22 4-46-2-58 4-6 8-9 18-12 30Z') + shine + `<ellipse cx="160" cy="62" rx="5" ry="9" fill="#e8a93a" transform="rotate(-30 160 62)"/>`, over: '' };
    case 11: {
      const rope = (x: number, lean: number): string => [0, 1, 2, 3, 4, 5].map((row) =>
        `<ellipse cx="${x + lean * row}" cy="${128 + row * 15}" rx="${11 - row * 0.7}" ry="10" fill="${row % 2 ? fill : dark}"/>`).join('') + `<rect x="${x + lean * 5 - 6}" y="211" width="12" height="7" rx="3" fill="#e8a93a"/><path d="M${x + lean * 5 - 6} 218q6 18 12 0Z" fill="${fill}"/>`;
      return { back: '', front: p(PARTED) + strand('M118 50c-22 10-35 32-39 58', 3) + strand('M124 50c22 10 35 32 39 58', 3), over: rope(73, -1.5) + rope(167, 1.5) };
    }
    case 12: {
      const locs = [66, 74, 82, 158, 166, 174].map((x, index) => `<path d="M${x < 120 ? 92 : 148} 60C${x} 74 ${x - 2} 120 ${x + (index % 2 ? 3 : -3)} ${168 + (index % 3) * 12}" fill="none" stroke="${index % 2 ? fill : dark}" stroke-width="10" stroke-linecap="round"/>`).join('');
      const top = [84, 96, 108, 120, 132, 144, 156].map((x, index) => `<path d="M120 48C${x} 46 ${x} 60 ${x + (x < 120 ? -4 : 4)} ${78 + Math.abs(x - 120) * 0.45}" fill="none" stroke="${index % 2 ? fill : dark}" stroke-width="11" stroke-linecap="round"/>`).join('');
      return { back: locs, front: top, over: '' };
    }
    case 13: return { back: '', front: `<path d="M79 98C76 66 96 51 120 51s44 15 41 47c-4-14-10-22-17-26-16 4-32 4-48 0-7 4-13 12-17 26Z" fill="${fill}" opacity=".62"/>`, over: '' };
    case 14: return { back: p('M72 132C62 72 84 40 120 40s58 32 48 92l-10 8H82Z', dark), front: p('M74 120C64 66 88 41 122 41c34 0 52 27 44 79-3-14-6-24-11-32-6 4-10 5-15 5l2-9c-12 10-30 14-50 13l5-8c-12 4-19 14-23 31Z') + shine + strand('M140 58c8 6 14 14 17 24'), over: '' };
    case 15: return { back: '', front: p('M104 60C102 34 112 22 122 20c10 3 18 14 15 40-10 6-22 6-33 0Z') + strand('M116 32c-3 8-4 16-3 24', 3) + `<path d="M79 100c0-16 5-28 14-36M161 100c0-16-5-28-14-36" fill="none" stroke="${fill}" stroke-width="5" opacity=".35" stroke-linecap="round"/>`, over: '' };
    default: return { back: '', front: '', over: '' };
  }
}

function eyePair(style: number, iris: string, skin: string): string {
  const deep = shade(skin, -0.62);
  if (style === 2 || style === 4) {
    const arc = style === 2 ? 'q8-10 16 0' : 'q8 7 16 0';
    return `<path d="M96 109${arc}M128 109${arc}" fill="none" stroke="${deep}" stroke-width="3.6" stroke-linecap="round"/>`;
  }
  const one = (x: number, closed: boolean): string => {
    if (closed) return `<path d="M${x - 8} 109q8-9 16 0" fill="none" stroke="${deep}" stroke-width="3.6" stroke-linecap="round"/>`;
    const tall = style === 1 ? 5.4 : style === 5 ? 8.6 : 7.4;
    const size = style === 5 ? 6.4 : 5.2;
    return `<ellipse cx="${x}" cy="108" rx="8.6" ry="${tall}" fill="#fffdf9"/><circle cx="${x}" cy="108.4" r="${size}" fill="${iris}"/><circle cx="${x}" cy="108.4" r="${size * 0.52}" fill="#15100e"/><circle cx="${x + 2}" cy="105.6" r="${style === 5 ? 2.5 : 1.7}" fill="#fff"/>${style === 5 ? `<circle cx="${x - 2.4}" cy="111" r="1.2" fill="#fff"/>` : ''}<path d="M${x - 9} ${107 - tall * 0.3}Q${x} ${106 - tall * 1.35} ${x + 9} ${107 - tall * 0.3}" fill="none" stroke="${deep}" stroke-width="2.6" stroke-linecap="round"/>`;
  };
  return one(103.5, false) + one(136.5, style === 3);
}

function mouth(style: number, skin: string): string {
  const lip = shade(skin, -0.42);
  switch (style) {
    case 1: return `<path d="M104 134q16 6 32 0-3 16-16 16t-16-16Z" fill="#7a2230"/><path d="M106 135q14 5 28 0l-1 4q-13 4-26 0Z" fill="#fff"/><path d="M112 146q8-5 16 0-8 5-16 0Z" fill="#e0697a"/>`;
    case 2: return `<path d="M109 139q11 5 22 0" fill="none" stroke="${lip}" stroke-width="3.2" stroke-linecap="round"/>`;
    case 3: return `<path d="M102 134q18 9 36 0-1 13-18 13t-18-13Z" fill="#fff" stroke="${lip}" stroke-width="2.4" stroke-linejoin="round"/>`;
    case 4: return `<ellipse cx="120" cy="141" rx="6.5" ry="7.5" fill="#7a2230"/><ellipse cx="120" cy="145" rx="4" ry="3" fill="#e0697a"/>`;
    case 5: return `<path d="M106 137q16 10 30-4" fill="none" stroke="${lip}" stroke-width="3.2" stroke-linecap="round"/>`;
    default: return `<path d="M105 136q15 12 30 0" fill="none" stroke="${lip}" stroke-width="3.4" stroke-linecap="round"/>`;
  }
}

function beard(style: number, fill: string): string {
  const moustache = `<path d="M120 129c-5-4-14-3-20 4 7 3 15 3 20-1 5 4 13 4 20 1-6-7-15-8-20-4Z" fill="${fill}"/>`;
  switch (style) {
    case 1: return `<path d="M83 116c2 26 16 41 37 41s35-15 37-41c-4 10-10 13-16 13-8-3-34-3-42 0-6 0-12-3-16-13Z" fill="${fill}" opacity=".28"/>`;
    case 2: return moustache;
    case 3: return `<path d="M82 112c1 32 16 49 38 49s37-17 38-49c-4 12-9 18-16 19-8-5-36-5-44 0-7-1-12-7-16-19Zm23 24q15-3 30 0-2 12-15 12t-15-12Z" fill="${fill}" fill-rule="evenodd"/>${moustache}`;
    case 4: return `<path d="M81 108c-2 44 14 74 39 74s41-30 39-74c-4 16-9 22-17 23-8-5-36-5-44 0-8-1-13-7-17-23Zm24 28q15-3 30 0-2 12-15 12t-15-12Z" fill="${fill}" fill-rule="evenodd"/>${moustache}<path d="M108 158c2 8 5 13 9 17M132 158c-2 8-5 13-9 17" fill="none" stroke="${shade(fill, 0.25)}" stroke-width="2" opacity=".5"/>`;
    case 5: return `${moustache}<path d="M110 151q10-4 20 0-1 14-10 16-9-2-10-16Z" fill="${fill}"/>`;
    default: return '';
  }
}

function glasses(style: number): string {
  const bridge = (color: string): string => `<path d="M114 107q6-4 12 0M90 106l-11-3M150 106l11-3" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
  switch (style) {
    case 1: return `<g fill="#fff" fill-opacity=".14" stroke="#2b2320" stroke-width="3"><circle cx="102" cy="108" r="13"/><circle cx="138" cy="108" r="13"/></g>${bridge('#2b2320')}`;
    case 2: return `<g fill="#fff" fill-opacity=".14" stroke="#8b2f24" stroke-width="3.4"><rect x="88" y="97" width="27" height="22" rx="6"/><rect x="125" y="97" width="27" height="22" rx="6"/></g>${bridge('#8b2f24')}`;
    case 3: return `<g fill="#14202b" stroke="#0c1218" stroke-width="2.6"><path d="M87 98h28c1 14-4 23-14 23s-15-9-14-23ZM125 98h28c1 14-4 23-14 23s-15-9-14-23Z"/></g><path d="M92 102l9 0-6 11ZM130 102l9 0-6 11Z" fill="#fff" opacity=".28"/>${bridge('#0c1218')}`;
    case 4: return `<g fill="#fff" fill-opacity=".16" stroke="#0e7c86" stroke-width="3.4" stroke-linejoin="round"><path d="M85 95c12 2 22 2 30 6 0 12-5 18-14 18s-14-8-16-24ZM155 95c-12 2-22 2-30 6 0 12 5 18 14 18s14-8 16-24Z"/></g>${bridge('#0e7c86')}`;
    case 5: return `<g fill="#fff" fill-opacity=".12" stroke="#d6a23b" stroke-width="2.4"><circle cx="102" cy="108" r="13.5"/><circle cx="138" cy="108" r="13.5"/></g>${bridge('#d6a23b')}`;
    default: return '';
  }
}

function hat(style: number, cloth: string): { back: string; front: string } {
  const deep = shade(cloth, -0.3);
  const pale = shade(cloth, 0.3);
  switch (style) {
    case 1: return { back: '', front: `<path d="M92 52c6-14 50-14 56 0 1 6-57 6-56 0Z" fill="${deep}"/><path d="M96 51c12 4 36 4 48 0" fill="none" stroke="${pale}" stroke-width="2.4" stroke-dasharray="3 4" stroke-linecap="round"/>` };
    case 2: return { back: `<path d="M58 206C52 150 54 36 120 36s68 114 62 170c-20 14-104 14-124 0Z" fill="${deep}"/>`, front: `<path d="M62 190C54 120 60 38 120 38s66 82 58 152c-12 14-32 18-58 18s-46-4-58-18Zm22-90c0 34 16 60 36 60s36-26 36-60-14-40-36-40-36 6-36 40Z" fill="${cloth}" fill-rule="evenodd"/><path d="M84 88c4-22 18-32 36-32s32 10 36 32M66 176c24 22 60 26 104 4M72 196c20 10 50 12 84 2" fill="none" stroke="${pale}" stroke-width="2.6" opacity=".6" stroke-linecap="round"/>` };
    case 3: return { back: '', front: `<path d="M74 84c-4-34 18-50 46-50s50 16 46 50c-28-8-64-8-92 0Z" fill="${cloth}"/><path d="M72 84c26-12 70-12 96 0 6 6 2 12-6 10-26-8-58-8-84 0-8 2-12-4-6-10Z" fill="${deep}"/><path d="M120 34v46M98 40c-6 12-8 26-7 40M142 40c6 12 8 26 7 40" fill="none" stroke="${deep}" stroke-width="2" opacity=".6"/><circle cx="120" cy="34" r="4" fill="${deep}"/>` };
    case 4: return { back: '', front: `<circle cx="120" cy="24" r="12" fill="${pale}"/><path d="M73 82c-3-34 18-52 47-52s50 18 47 52Z" fill="${cloth}"/><path d="M92 40v40M106 33v47M120 31v49M134 33v47M148 40v40" stroke="${deep}" stroke-width="3" opacity=".4"/><rect x="69" y="72" width="102" height="18" rx="9" fill="${deep}"/>` };
    case 5: return { back: `<ellipse cx="120" cy="74" rx="82" ry="22" fill="#b98a48"/>`, front: `<path d="M82 74c-2-32 12-48 38-48s40 16 38 48Z" fill="#e2b76f"/><path d="M81 74c24 10 54 10 78 0l1-12c-26 9-54 9-80 0Z" fill="${cloth}"/><path d="M38 76c24-8 40-6 44-4 24 10 52 10 76 0 4-2 20-4 44 4-22 20-142 20-164 0Z" fill="#edc983"/><path d="M50 78c30 12 110 12 140 0" fill="none" stroke="#b98a48" stroke-width="2" opacity=".7"/>` };
    case 6: return { back: '', front: `<path d="M72 112C64 58 84 34 120 34s56 24 48 78" fill="none" stroke="#20262e" stroke-width="8" stroke-linecap="round"/><rect x="62" y="96" width="18" height="34" rx="9" fill="${cloth}"/><rect x="160" y="96" width="18" height="34" rx="9" fill="${cloth}"/><rect x="66" y="102" width="5" height="22" rx="2.5" fill="${pale}"/><rect x="169" y="102" width="5" height="22" rx="2.5" fill="${pale}"/>` };
    case 7: return { back: '', front: `<g transform="translate(158 74)">${[0, 72, 144, 216, 288].map((turn) => `<ellipse cx="0" cy="-10" rx="7" ry="10" fill="#f2798f" transform="rotate(${turn})"/>`).join('')}<circle r="6" fill="#f4c542"/></g>` };
    case 8: return { back: '', front: `<path d="M84 64l-6-34 20 15 22-25 22 25 20-15-6 34c-22 8-50 8-72 0Z" fill="#f0bd45" stroke="#b87f1e" stroke-width="2.4" stroke-linejoin="round"/><circle cx="120" cy="52" r="5" fill="#c23a5e"/><circle cx="98" cy="55" r="3.6" fill="#1f8f86"/><circle cx="142" cy="55" r="3.6" fill="#1f8f86"/>` };
    case 9: return { back: '', front: `<path d="M74 86c18-14 74-14 92 0l-1-14c-24-12-66-12-90 0Z" fill="${cloth}"/><path d="M164 76c14 2 20 10 26 22-10 0-20-4-27-12ZM165 82c8 8 10 18 8 30-8-6-12-16-12-26Z" fill="${deep}"/><path d="M80 78c22-8 58-8 80 0" fill="none" stroke="${pale}" stroke-width="2.4" stroke-dasharray="2 6" stroke-linecap="round"/>` };
    default: return { back: '', front: '' };
  }
}

function extras(style: number, skin: string): string {
  const spot = shade(skin, -0.35);
  switch (style) {
    case 1: return `<g fill="${spot}" opacity=".6">${[[96, 121], [102, 124], [91, 125], [98, 128], [144, 121], [138, 124], [149, 125], [142, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5"/>`).join('')}</g>`;
    case 2: return `<circle cx="138" cy="131" r="1.9" fill="${shade(skin, -0.6)}"/>`;
    case 3: return '<g fill="none" stroke="#e8b23c" stroke-width="3"><circle cx="77" cy="134" r="8"/><circle cx="163" cy="134" r="8"/></g>';
    case 4: return '<path d="M124 127a3.4 3.4 0 1 1-5 2" fill="none" stroke="#e8b23c" stroke-width="2" stroke-linecap="round"/>';
    case 5: return '<g fill="#5fd4c4"><circle cx="77" cy="129" r="3.4"/><circle cx="163" cy="129" r="3.4"/></g>';
    default: return '';
  }
}

function clothes(style: number, color: string): { back: string; front: string } {
  const deep = shade(color, -0.28);
  const pale = shade(color, 0.32);
  const body = `<path d="M24 244c2-40 30-56 74-62 10 12 34 12 44 0 44 6 72 22 74 62Z" fill="url(#c)"/><path d="M58 206c-6 12-8 24-8 38M182 206c6 12 8 24 8 38" fill="none" stroke="${deep}" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
  switch (style) {
    case 1: return { back: `<path d="M66 196c-6-34 20-44 54-44s60 10 54 44c-20 14-88 14-108 0Z" fill="${deep}"/>`, front: `${body}<path d="M92 184c8 22 48 22 56 0l10 6c-10 32-66 32-76 0Z" fill="${deep}"/><path d="M104 208v24M136 208v22" stroke="${pale}" stroke-width="3.6" stroke-linecap="round"/>` };
    case 2: return { back: '', front: `${body}<path d="M98 178l22 24-18 14-16-32ZM142 178l-22 24 18 14 16-32Z" fill="${pale}"/><path d="M120 202v42" stroke="${deep}" stroke-width="2.4"/><circle cx="120" cy="218" r="2.6" fill="${deep}"/><circle cx="120" cy="234" r="2.6" fill="${deep}"/>` };
    case 3: return { back: '', front: `${body}<path d="M98 160c12 8 32 8 44 0l4 28c-14 12-38 12-52 0Z" fill="${pale}"/><path d="M96 172c14 8 34 8 48 0" fill="none" stroke="${deep}" stroke-width="2" opacity=".5"/>` };
    case 4: return { back: '', front: `<path d="M24 244c2-40 30-56 74-62 10 12 34 12 44 0 44 6 72 22 74 62Z" fill="#f6f1e7"/><path d="M24 244c2-40 30-56 72-62l20 62ZM216 244c-2-40-30-56-72-62l-20 62Z" fill="url(#c)"/><path d="M96 182l-14 26 14 6-6 8 26 22ZM144 182l14 26-14 6 6 8-26 22Z" fill="${deep}"/>` };
    case 5: return { back: '', front: `${body}<path d="M34 212c40 12 132 12 172 0M27 230c44 12 142 12 186 0" fill="none" stroke="${pale}" stroke-width="7"/>` };
    case 6: return { back: '', front: `<path d="M24 244c2-40 30-56 74-62 10 12 34 12 44 0 44 6 72 22 74 62Z" fill="${pale}"/><path d="M84 244v-34h72v34Z" fill="url(#c)"/><path d="M84 212l-6-26M156 212l6-26" stroke="${color}" stroke-width="12" stroke-linecap="round"/><circle cx="86" cy="212" r="4" fill="#e8b23c"/><circle cx="154" cy="212" r="4" fill="#e8b23c"/>` };
    case 7: return { back: '', front: `${body}<path d="M96 184c10 24 38 24 48 0l8 3c-8 34-56 34-64 0Z" fill="${pale}"/><path d="M94 198l5 5 5-5M108 209l5 5 5-5M122 214l5 5 5-5M138 205l5 5 5-5" fill="none" stroke="${deep}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` };
    case 8: return { back: '', front: `${body}<path d="M86 184c14 26 54 26 68 0 6 4 8 12 4 18-16 24-60 24-76 0-4-6-2-14 4-18Z" fill="${pale}"/><path d="M140 208c12 8 14 22 10 36h-18c4-12 4-22-2-32Z" fill="${pale}"/><path d="M92 198c14 14 42 14 56 0M136 222l12-2M135 234l14-2" fill="none" stroke="${deep}" stroke-width="2.4" opacity=".5" stroke-linecap="round"/>` };
    default: return { back: '', front: `${body}<path d="M96 184c10 18 38 18 48 0" fill="none" stroke="${deep}" stroke-width="4" stroke-linecap="round"/>` };
  }
}

function scene(style: number, light: string, deep: string): string {
  switch (style) {
    case 1: return `<circle cx="120" cy="104" r="78" fill="${light}" opacity=".6"/>`;
    case 2: return `<g fill="${light}" opacity=".34">${Array.from({ length: 12 }, (_, turn) => `<path d="M120 110L106-60h28Z" transform="rotate(${turn * 30} 120 110)"/>`).join('')}</g>`;
    case 3: return `<g fill="#fff">${[[30, 40, 2], [58, 22, 1.4], [92, 30, 1.8], [176, 26, 2], [206, 52, 1.5], [214, 96, 2.2], [24, 92, 1.6], [42, 140, 1.4], [198, 140, 1.7], [150, 14, 1.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><path d="M196 34a20 20 0 1 0 14 34 16 16 0 0 1-14-34Z" fill="#ffeebf"/>`;
    case 4: return `<circle cx="186" cy="62" r="24" fill="#fff4cf" opacity=".9"/><path d="M0 176c40-40 74-30 104-8s80 18 136-24v96H0Z" fill="${shade(deep, 0.14)}"/><path d="M0 204c50-22 90-14 130-4s74 4 110-14v54H0Z" fill="${shade(deep, -0.2)}"/>`;
    case 5: return `<g fill="none" stroke="${light}" stroke-width="7" opacity=".45">${[66, 96, 126, 156, 186].map((y) => `<path d="M-10 ${y}q21-18 42 0t42 0 42 0 42 0 42 0 42 0"/>`).join('')}</g>`;
    case 6: return `<circle cx="120" cy="104" r="70" fill="${light}"/><g fill="${deep}">${[112, 126, 140, 154].map((y, row) => `<rect x="40" y="${y}" width="160" height="${3 + row * 1.6}"/>`).join('')}</g><g stroke="${light}" stroke-width="1.6" opacity=".6"><path d="M0 190h240M0 206h240M0 226h240M120 180L40 240M120 180l80 60M120 180l-150 60M120 180l150 60"/></g>`;
    case 7: return `<g opacity=".5">${[[36, 60, 26], [206, 80, 32], [40, 168, 20], [200, 180, 24], [120, 14, 22]].map(([x, y, r], index) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${index % 2 ? light : shade(deep, 0.3)}"/>`).join('')}</g>`;
    default: return '';
  }
}

const MOTION = '<style>.h{transform-origin:120px 190px;animation:n 2.6s ease-in-out}.e{transform-origin:120px 108px;animation:k 1.5s 3}@keyframes n{0%{transform:rotate(-5deg)}45%{transform:rotate(3deg)}}@keyframes k{0%,78%,100%{transform:none}89%{transform:scaleY(.08)}}@media (prefers-reduced-motion:reduce){.h,.e{animation:none}}</style>';

/** `still` leaves out the greeting and the blinks, for tiles shown many at a time. */
export function drawAvatar(recipe: AvatarRecipe, still = false): string {
  const skin = SKIN[recipe.skin]!;
  const hairColor = HAIR[recipe.hairColor]!;
  const cloth = CLOTH[recipe.clothesColor]!;
  const [light, deep] = SKY[recipe.sceneColor]!;
  const covered = recipe.hat === 2;
  const locks = covered ? hair(0, '', '', '') : hair(recipe.hair, hairColor, shade(hairColor, -0.26), shade(hairColor, 0.45));
  const wear = clothes(recipe.clothes, cloth);
  const top = hat(recipe.hat, recipe.hat === 6 ? cloth : CLOTH[(recipe.clothesColor + 1) % CLOTH.length]!);
  const shadow = shade(skin, -0.2);
  const brow = shade(hairColor, recipe.hairColor === 8 ? -0.35 : -0.2);
  const browPaths = ['M94 95q9-6 18-2M128 93q9-4 18 2', 'M94 96h18M128 96h18', 'M95 98q7-11 17-7M128 91q10-4 17 7', 'M95 92q9-4 17 3M128 95q8-7 17-3'][recipe.brows]!;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 6 212 212" width="240" height="240"><defs><linearGradient id="b" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${deep}"/></linearGradient><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${shade(cloth, 0.1)}"/><stop offset="1" stop-color="${shade(cloth, -0.24)}"/></linearGradient><radialGradient id="s" cx=".4" cy=".34" r=".78"><stop stop-color="${shade(skin, 0.16)}"/><stop offset=".62" stop-color="${skin}"/><stop offset="1" stop-color="${shadow}"/></radialGradient></defs>${still ? '' : MOTION}<rect width="240" height="240" fill="url(#b)"/>${scene(recipe.scene, light, deep)}<g class="h">${top.back}${locks.back}</g>${wear.back}<path d="M103 140h34v40c-6 14-28 14-34 0Z" fill="${shadow}"/><path d="M103 152c8 14 26 14 34 0v8c-10 14-24 14-34 0Z" fill="${shade(skin, -0.34)}" opacity=".5"/>${wear.front}<g class="h"><g fill="${skin}"><ellipse cx="79" cy="112" rx="8" ry="12"/><ellipse cx="161" cy="112" rx="8" ry="12"/></g><path d="M77 107q4 5 1 11M163 107q-4 5-1 11" fill="none" stroke="${shadow}" stroke-width="2.4" stroke-linecap="round"/><path d="${FACES[recipe.face]}" fill="url(#s)"/><g fill="#ee6d6d" opacity=".2"><ellipse cx="95" cy="125" rx="10" ry="6"/><ellipse cx="145" cy="125" rx="10" ry="6"/></g>${beard(recipe.beard, shade(hairColor, -0.12))}<g class="e">${eyePair(recipe.eyes, EYES[recipe.eyeColor]!, skin)}</g><path d="${browPaths}" fill="none" stroke="${brow}" stroke-width="4" stroke-linecap="round"/><path d="M120 108c-1 7-6 12-5 15 2 3 8 3 10 0" fill="none" stroke="${shade(skin, -0.3)}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>${mouth(recipe.mouth, skin)}${extras(recipe.extras, skin)}${locks.front}${glasses(recipe.glasses)}${top.front}</g>${locks.over ? `<g>${locks.over}</g>` : ''}</svg>`;
}

/** The avatar as an image address, or undefined when the id is not a recipe. */
export function madeAvatarUrl(id: string | null | undefined): string | undefined {
  const recipe = decodeAvatar(id);
  return recipe ? `data:image/svg+xml,${encodeURIComponent(drawAvatar(recipe))}` : undefined;
}
