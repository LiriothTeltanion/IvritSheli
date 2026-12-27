// Module: profile avatars
// Purpose: Name every ready-made portrait and turn any saved avatar id into the picture to show.
// Notes: An id is a painted portrait, a recipe from the avatar maker, or one of the first drawings. The first drawings are no
//        longer offered, but whoever chose one keeps it.

import { madeAvatarUrl } from './avatarMaker';

export const AVATAR_FAMILIES = ['people', 'animals', 'dreams'] as const;
export type AvatarFamily = (typeof AVATAR_FAMILIES)[number];

export interface AvatarPreset { id: string; family: AvatarFamily; imageUrl: string }

const portraits = (family: AvatarFamily, count: number): AvatarPreset[] => Array.from({ length: count }, (_, index) => {
  const name = `${family}-${String(index + 1).padStart(2, '0')}`;
  return { id: `art-${name}`, family, imageUrl: `/assets/avatars/painted/${name}.webp` };
});

export const AVATAR_PRESETS: readonly AvatarPreset[] = [
  ...portraits('people', 24), ...portraits('animals', 12), ...portraits('dreams', 12),
];

const FIRST_DRAWINGS: Readonly<Record<string, string>> = {
  'preset-amber': '/assets/avatars/avatar_east_asian_woman_1787021705776.webp',
  'preset-charcoal': '/assets/avatars/avatar_black_man_1787021714009.webp',
  'preset-brown': '/assets/avatars/avatar_caucasian_woman_1787021721000.webp',
  'preset-dark': '/assets/avatars/avatar_south_asian_man_1787021729078.webp',
  'preset-neutral': '/assets/avatars/avatar_hispanic_woman_1787021736082.webp',
  'preset-girl': '/assets/avatars/avatar_east_asian_man_1787021744263.webp',
  'preset-boy': '/assets/avatars/avatar_black_woman_1787021752711.webp',
  'preset-female': '/assets/avatars/avatar_caucasian_man_1787021760784.webp',
  'preset-male': '/assets/avatars/avatar_new_woman_1787022359328.webp',
  'preset-person': '/assets/avatars/avatar_indigenous_man_1787021775586.webp',
  'preset-sun': '/assets/avatars/avatar_asian_woman_2_1787022367305.webp',
  'preset-moon': '/assets/avatars/avatar_black_man_2_1787022374560.webp',
  'preset-phoenix': '/assets/avatars/avatar_hispanic_man_2.webp',
  'preset-oasis': '/assets/avatars/avatar_middle_eastern_man_2.webp',
  'preset-earth': '/assets/avatars/avatar_indigenous_woman_2.webp',
};

export function avatarSource(id: string | null | undefined): string | undefined {
  if (!id) return undefined;
  return AVATAR_PRESETS.find((preset) => preset.id === id)?.imageUrl ?? FIRST_DRAWINGS[id] ?? madeAvatarUrl(id);
}
