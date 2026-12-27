// Module: level medal art
// Purpose: Draw the shape behind the level number: twelve outlines in six materials.
// Notes: Drawn in code, so it stays sharp from the small medal in the header to the big one in the profile.

import { useId } from 'react';
import { METALS } from '../frameMetals';
import type { LevelMedal, MedalShape } from '../profileStyles';

/** A closed outline whose reach changes with the angle. */
function polar(reach: (angle: number) => number, steps = 120): string {
  return `${Array.from({ length: steps }, (_, index) => {
    const angle = (index / steps) * Math.PI * 2 - Math.PI / 2;
    const size = reach(angle + Math.PI / 2);
    return `${index ? 'L' : 'M'}${(Math.cos(angle) * size).toFixed(1)} ${(Math.sin(angle) * size).toFixed(1)}`;
  }).join('')}Z`;
}
/** Straight-sided figures: how far a side is at each angle. */
const sided = (sides: number, size: number) => (angle: number): number =>
  size * Math.cos(Math.PI / sides) / Math.cos(((angle + Math.PI / sides) % (Math.PI * 2 / sides)) - Math.PI / sides);
const pointed = (points: number, inner: number, size: number) => (angle: number): number => {
  const part = Math.abs(((angle * points / Math.PI) % 2 + 2) % 2 - 1);
  return size * (inner + (1 - inner) * part);
};

const OUTLINES: Record<MedalShape, string> = {
  coin: polar(() => 44),
  hexagon: polar(sided(6, 48)),
  shield: 'M0-47C14-39 29-36 43-36C45-4 37 28 0 48C-37 28-45-4-43-36C-29-36-14-39 0-47Z',
  flower: polar((angle) => 40 + Math.cos(angle * 6) * 7),
  star: polar(pointed(5, .66, 51), 100),
  drop: 'M0-50C12-31 40-12 40 12C40 34 22 47 0 47C-22 47-40 34-40 12C-40-12-12-31 0-50Z',
  diamond: 'M-28-40H28L49-10L0 49L-49-10Z',
  sun: polar(pointed(16, .84, 49), 160),
  heart: 'M0 47C-24 30-49 10-49-14C-49-34-35-43-23-43C-11-43-3-36 0-28C3-36 11-43 23-43C35-43 49-34 49-14C49 10 24 30 0 47Z',
  shell: 'M-13 46C-34 34-48 12-47-10C-42-19-38-22-34-25C-30-35-24-38-18-39C-11-46-6-47 0-47C6-47 11-46 18-39C24-38 30-35 34-25C38-22 42-19 47-10C48 12 34 34 13 46Z',
  crown: 'M-44 42L-49-22L-27-6L-15-42L0-16L15-42L27-6L49-22L44 42Z',
  compass: polar((angle) => Math.max(sided(4, 49)(angle), sided(4, 49)(angle + Math.PI / 4)), 160),
};

export function LevelMedalArt({ medal }: { medal: LevelMedal }): React.JSX.Element {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const tones = METALS[medal.material];
  const outline = OUTLINES[medal.shape];
  return (
    <svg className="level-medal" viewBox="-54 -54 108 108" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
          {tones.map((tone, index) => <stop key={index} offset={index / (tones.length - 1)} stopColor={tone} />)}
        </linearGradient>
        <radialGradient id={`${id}l`} cx=".32" cy=".22" r=".8"><stop offset="0" stopColor="#fff" stopOpacity=".78" /><stop offset=".55" stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <path d={outline} fill={`url(#${id}m)`} stroke="#1b1408" strokeWidth="6" strokeLinejoin="round" />
      <path d={outline} fill={`url(#${id}l)`} />
      <path d={outline} transform="scale(.84)" fill="none" stroke="#fff" strokeOpacity=".62" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  );
}
