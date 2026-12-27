// Module: reward metals
// Purpose: Share the light, middle and dark tone of each reward material between frames and level medals.

import type { FrameMaterial } from './profileRewards';

/** Light, middle and dark of each material. Aurora runs through several hues instead. */
export const METALS: Record<FrameMaterial, readonly string[]> = {
  clay: ['#e9a177', '#c26a45', '#7f3d28'],
  bronze: ['#f3c896', '#b97a3f', '#6b4020'],
  silver: ['#ffffff', '#b9c9dc', '#62768d'],
  turquoise: ['#b6fff1', '#2cc4b2', '#0c6a72'],
  gold: ['#fff3bf', '#f0b93a', '#9a6410'],
  aurora: ['#7ff5d8', '#6aa8ff', '#c07bff', '#ff7fb2', '#ffd36b', '#7ff5d8'],
};
