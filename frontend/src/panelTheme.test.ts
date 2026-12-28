// Module: panel theme test
// Purpose: Keep every raised panel readable in the light theme.
// Notes: Panels once had their dark colour written in place, so Settings was dark text on dark cards for anyone using light.

import { describe, expect, it } from 'vitest';

const SHEETS = import.meta.glob('./**/*.css', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
/** Small instruments that are dark in both themes on purpose, or that have their own light rules. */
const DARK_ON_PURPOSE = ['audio-waveform-visualizer.css', 'hebrew-stroke-viewer.css', 'living-hebrew-atlas.css'];

describe('panel colours', () => {
  it('are read from the theme and never written in place', () => {
    expect(Object.keys(SHEETS).length).toBeGreaterThan(10);
    const fixed = Object.entries(SHEETS)
      .filter(([path]) => !DARK_ON_PURPOSE.some((name) => path.endsWith(name)))
      .flatMap(([path, css]) => (css.match(/background[^;]*rgba\((?:8, 22, 38|4, 13, 24),[^;]*/g) ?? []).map((rule) => `${path}: ${rule}`));
    expect(fixed).toEqual([]);
  });

  it('have a value of their own in each theme', () => {
    const css = SHEETS['./styles.css']!;
    for (const name of ['--panel-rgb', '--panel-deep-rgb', '--panel-text', '--panel-muted', '--panel-shadow']) {
      const values = [...css.matchAll(new RegExp(`${name}: ([^;]+);`, 'g'))].map((match) => match[1]);
      expect(new Set(values).size, name).toBe(2);
    }
  });
});
