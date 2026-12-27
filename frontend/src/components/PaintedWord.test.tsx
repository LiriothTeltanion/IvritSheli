// Module: painted word tests
// Purpose: Every listed painting exists, keeps its reviewed description, moves briefly, and has a drawn fallback.

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PAINTED_WORD_KEYS, paintedClip, paintedScene, paintedSource } from '../visuals/paintedWords';
import { A0_SEMANTIC_VISUAL_KEYS } from '../visuals/a0VisualRecipes';
import { DictionaryVisualCue } from './DictionaryVisualCue';

const files = Object.keys(import.meta.glob('../../public/art-direction/words/*', { query: '?url' }))
  .map((path) => path.split('/').pop()!);
const css = (Object.values(
  import.meta.glob('./painted-word.css', { query: '?raw', import: 'default', eager: true }),
)[0] as string).replace(/\/\*[\s\S]*?\*\//g, '');

function visual(key: string) {
  return { key, emoji: '', alt: { en: 'A picture', es: 'Una imagen', he: 'תמונה' } };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('painted words', () => {
  it('paints all 240 reviewed words', () => {
    expect(A0_SEMANTIC_VISUAL_KEYS).toHaveLength(240);
    expect(A0_SEMANTIC_VISUAL_KEYS.filter((key) => !paintedScene(key))).toEqual([]);
  });

  it('ships both sizes of every painting, and nothing that no word uses', () => {
    const expected = PAINTED_WORD_KEYS.flatMap((key) => [
      paintedSource(key, 'large'), paintedSource(key, 'small'), ...(paintedClip(key) ? [paintedClip(key)!] : []),
    ].map((source) => source.split('/').pop()!));
    expect(files.sort()).toEqual(expected.sort());
  });

  it('keeps every subject inside the picture', () => {
    for (const key of PAINTED_WORD_KEYS) {
      const { x, y } = paintedScene(key)!;
      expect(x, key).toBeGreaterThanOrEqual(10);
      expect(x, key).toBeLessThanOrEqual(90);
      expect(y, key).toBeGreaterThanOrEqual(10);
      expect(y, key).toBeLessThanOrEqual(90);
    }
  });

  it('describes the picture in the learner language and hides a decorative one', () => {
    const { rerender, container } = render(<DictionaryVisualCue visual={visual('food.food')} locale="he" />);
    expect(screen.getByRole('img', { name: 'תמונה' })).toBeInTheDocument();
    rerender(<DictionaryVisualCue visual={visual('food.food')} locale="he" decorative />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.querySelector('button')).not.toBeInTheDocument();
  });

  it('brings back the drawn scene when a painting cannot load', async () => {
    const { container } = render(<DictionaryVisualCue visual={visual('nature.cat')} locale="es" />);
    fireEvent.error(screen.getByRole('img'));
    await waitFor(() => expect(container.querySelector('svg[data-visual-id="nature.cat"]')).toBeInTheDocument());
    expect(screen.getByRole('img', { name: 'Una imagen' })).toBeInTheDocument();
  });

  it('plays from the keyboard or a touch, shows its effect, and rests within five seconds', () => {
    vi.useFakeTimers();
    const { container } = render(<DictionaryVisualCue visual={visual('food.food')} locale="es" />);
    const frame = container.querySelector('[data-visual-id="food.food"]')!;
    expect(frame).not.toHaveAttribute('data-playing');
    for (let count = 0; count < 2; count += 1) {
      fireEvent.click(screen.getByRole('button', { name: /Una imagen/ }));
      expect(frame).toHaveAttribute('data-playing');
      expect(container.querySelectorAll('.painted-fx__steam')).toHaveLength(3);
    }
    act(() => vi.advanceTimersByTime(4999));
    expect(frame).not.toHaveAttribute('data-playing');
    expect(container.querySelector('.painted-word__effect')).not.toBeInTheDocument();
  });

  it('stays still in a list and under reduced motion', () => {
    const { container, unmount } = render(<DictionaryVisualCue visual={visual('food.food')} locale="es" size="thumbnail" />);
    expect(container.querySelector('button')).not.toBeInTheDocument();
    expect(container.querySelector('img')).toHaveAttribute('src', expect.stringContaining('food.food-small.webp'));
    unmount();
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce'), addEventListener() {}, removeEventListener() {} }));
    const still = render(<DictionaryVisualCue visual={visual('food.food')} locale="es" size="hero" />);
    fireEvent.pointerDown(still.container.querySelector('[data-visual-id]')!);
    expect(still.container.querySelector('[data-playing], button')).not.toBeInTheDocument();
  });

  it('uncovers the picture step by step and plays only the last one', () => {
    const { container } = render(<>{([0, 1, 2] as const).map((stage) => (
      <DictionaryVisualCue key={stage} visual={visual('food.food')} locale="es" hintStage={stage} />
    ))}</>);
    screen.getAllByRole('button').forEach((button) => fireEvent.click(button));
    expect(container.querySelectorAll('.painted-word__effect')).toHaveLength(1);
  });

  it('starts movement only where motion is welcome', () => {
    const outside = css.slice(0, css.indexOf('@media (prefers-reduced-motion: no-preference)'));
    expect(outside).not.toMatch(/animation|transition/);
  });
});
