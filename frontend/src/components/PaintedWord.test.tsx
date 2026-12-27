// Module: painted word tests
// Purpose: Every listed painting exists, keeps its reviewed description, moves briefly, and has a drawn fallback.

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasWater, PAINTED_WORD_KEYS, paintedClip, paintedScene, paintedSource } from '../visuals/paintedWords';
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
  it('paints all 300 reviewed words: the 240 with a drawn scene and the 60 everyday ones', () => {
    expect(A0_SEMANTIC_VISUAL_KEYS).toHaveLength(240);
    expect(PAINTED_WORD_KEYS).toHaveLength(300);
    expect(A0_SEMANTIC_VISUAL_KEYS.filter((key) => !paintedScene(key))).toEqual([]);
  });

  it('ships both sizes of every painting, and nothing that no word uses', () => {
    const expected = PAINTED_WORD_KEYS.flatMap((key) => [
      paintedSource(key, 'large'), paintedSource(key, 'small'), ...(paintedClip(key) ? [paintedClip(key)!] : []),
    ].map((source) => source.split('/').pop()!));
    expect(files.sort()).toEqual(expected.sort());
  });

  it('ripples only the pictures that show water, whatever words have a clip', () => {
    expect(PAINTED_WORD_KEYS.filter(hasWater)).toHaveLength(11);
    expect(hasWater('places.sea')).toBe(true);
    expect(hasWater('food.bread')).toBe(false);
  });

  it('falls back to the drawing of the theme when a painted-only picture cannot load', () => {
    const { container } = render(<DictionaryVisualCue visual={visual('market.fish')} locale="es" />);
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('.category-art')).toBeInTheDocument();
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
    // The drawings are a separate download, so a busy machine can need more than the usual second.
    await waitFor(() => expect(container.querySelector('svg[data-visual-id="nature.cat"]')).toBeInTheDocument(), { timeout: 15_000 });
    expect(screen.getByRole('img', { name: 'Una imagen' })).toBeInTheDocument();
  }, 20_000);

  it('plays from the keyboard or a touch, falls back to steam on a video error, and rests within five seconds', () => {
    vi.useFakeTimers();
    const { container } = render(<DictionaryVisualCue visual={visual('food.food')} locale="es" />);
    const frame = container.querySelector('[data-visual-id="food.food"]')!;
    expect(frame).not.toHaveAttribute('data-playing');
    for (let count = 0; count < 2; count += 1) {
      fireEvent.click(screen.getByRole('button', { name: /Una imagen/ }));
      expect(frame).toHaveAttribute('data-playing');
      if (count === 0) {
        const video = container.querySelector('video')!;
        expect(video.src).toContain('food.food.mp4');
        fireEvent.error(video);
      }
      expect(container.querySelector('video')).toBeNull();
      expect(container.querySelectorAll('.painted-fx__steam')).toHaveLength(3);
    }
    act(() => vi.advanceTimersByTime(4999));
    expect(frame).not.toHaveAttribute('data-playing');
    expect(container.querySelector('.painted-word__effect')).not.toBeInTheDocument();
  });

  it('plays the clip of the word silently and shows it only once it runs', () => {
    const { container } = render(<DictionaryVisualCue visual={visual('food.food')} locale="es" />);
    fireEvent.click(screen.getByRole('button', { name: /Una imagen/ }));
    const clip = container.querySelector('video')!;
    expect(clip.muted).toBe(true);
    expect(clip).toHaveAttribute('src', expect.stringContaining('food.food.mp4'));
    expect(container.querySelector('[data-clip="waiting"]')).toBeInTheDocument();
    fireEvent.playing(clip);
    expect(container.querySelector('[data-clip="ready"]')).toBeInTheDocument();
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

  it('wakes with a resting mouse, not with one passing by or a finger scrolling', () => {
    vi.useFakeTimers();
    const { container } = render(<DictionaryVisualCue visual={visual('food.food')} locale="es" />);
    const button = container.querySelector('button')!;
    fireEvent(button, new MouseEvent('pointerenter'));
    act(() => { vi.advanceTimersByTime(500); });
    expect(container.querySelector('[data-playing]')).not.toBeInTheDocument();
    const mouse = (type: string): Event => Object.assign(new MouseEvent(type), { pointerType: 'mouse' });
    fireEvent(button, mouse('pointerenter'));
    act(() => { vi.advanceTimersByTime(40); });
    fireEvent(button, mouse('pointerleave'));
    act(() => { vi.advanceTimersByTime(500); });
    expect(container.querySelector('[data-playing]')).not.toBeInTheDocument();
    fireEvent(button, mouse('pointerenter'));
    act(() => { vi.advanceTimersByTime(120); });
    expect(container.querySelector('[data-playing]')).toBeInTheDocument();
  });

  it('lets the control around a thumbnail wake it from the mouse', () => {
    vi.useFakeTimers();
    const { container } = render(
      <button type="button"><DictionaryVisualCue visual={visual('food.food')} locale="es" size="thumbnail" /></button>,
    );
    expect(container.querySelector('[data-playing]')).not.toBeInTheDocument();
    fireEvent(container.querySelector('button')!, Object.assign(new MouseEvent('pointerenter'), { pointerType: 'mouse' }));
    act(() => { vi.advanceTimersByTime(120); });
    expect(container.querySelector('[data-playing]')).toBeInTheDocument();
  });

  it('uncovers the picture step by step and plays only the last one', () => {
    const { container } = render(<>{([0, 1, 2] as const).map((stage) => (
      <DictionaryVisualCue key={stage} visual={visual('food.food')} locale="es" hintStage={stage} />
    ))}</>);
    screen.getAllByRole('button').forEach((button) => fireEvent.click(button));
    const clips = container.querySelectorAll('video');
    expect(clips).toHaveLength(1);
    expect(clips[0]!.muted).toBe(true);
    fireEvent.error(clips[0]!);
    expect(container.querySelectorAll('.painted-word__effect')).toHaveLength(1);
  });

  it('plays the muted greeting, then keeps its still picture if the movie fails', () => {
    const { container } = render(<DictionaryVisualCue visual={visual('greetings.hello')} locale="en" />);
    expect(container.querySelector('video')).toBeNull();
    fireEvent.click(screen.getByRole('button'));
    const video = container.querySelector('video')!;
    expect(video.muted).toBe(true);
    expect(video.src).toContain('greetings.hello.mp4');
    fireEvent.playing(video);
    expect(container.querySelector('[data-clip="ready"]')).toBeInTheDocument();
    fireEvent.error(video);
    expect(container.querySelector('video')).toBeNull();
    expect(screen.getByRole('img')).toHaveAttribute('src', expect.stringContaining('greetings.hello.webp'));
  });

  it('stops all drawing and playback as soon as reduced motion is requested', () => {
    let change: ((event: MediaQueryListEvent) => void) | undefined;
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_: string, listener: typeof change) => { change = listener; },
      removeEventListener() {},
    }));
    const { container } = render(<DictionaryVisualCue visual={visual('greetings.hello')} locale="en" />);
    fireEvent.click(screen.getByRole('button'));
    expect(container.querySelector('video')).toBeInTheDocument();
    act(() => change?.({ matches: true } as MediaQueryListEvent));
    expect(container.querySelector('canvas, video, button, [data-playing]')).toBeNull();
    expect(screen.getByRole('img')).toBeVisible();
  });

  it('starts movement only where motion is welcome', () => {
    const outside = css.slice(0, css.indexOf('@media (prefers-reduced-motion: no-preference)'));
    expect(outside).not.toMatch(/animation|transition/);
  });
});
