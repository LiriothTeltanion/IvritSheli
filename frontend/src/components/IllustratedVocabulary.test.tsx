import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SemanticWordIllustration } from './SemanticWordIllustration';
import { HOUSEHOLD_KEYS } from './semantic-scenes/atelier/householdKeys';
import { pickIllustration } from './semantic-scenes/atelier/catalog';
import { A0_SEMANTIC_VISUAL_KEYS } from '../visuals/a0VisualRecipes';

function visual(key: string) {
  return { key, emoji: '', alt: { en: 'An illustration', es: 'Una ilustración', he: 'איור' } };
}

const keys = A0_SEMANTIC_VISUAL_KEYS.filter(pickIllustration);

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Illustrated vocabulary', () => {
  it('enhances twenty-six reviewed meanings and leaves the other players alone', () => {
    expect(keys).toHaveLength(26);
    expect(pickIllustration('food.water')).toBeUndefined();
    expect(pickIllustration('toString')).toBeUndefined();
  });

  it.each(keys)('keeps hints and paint local to each copy of %s', (key) => {
    const { container } = render(
      <>
        <SemanticWordIllustration visual={visual(key)} locale="he" hintStage={0} />
        <SemanticWordIllustration visual={visual(key)} locale="he" hintStage={1} />
        <SemanticWordIllustration visual={visual(key)} locale="he" hintStage={2} />
      </>,
    );
    const ids = Array.from(container.querySelectorAll('[id]'), (node) => node.id);
    expect(new Set(ids).size).toBe(ids.length);
    const images = screen.getAllByRole('img', { name: 'איור' });
    expect(images).toHaveLength(3);
    images.forEach((img, index) => {
      expect(img).toHaveAttribute('data-atelier');
      expect(img.querySelector('[data-painted-backdrop]')).toBeInTheDocument();
      const layers = Array.from(img.querySelectorAll('[data-visual-layer]'), (el) =>
        el.getAttribute('data-visual-layer'),
      );
      expect([...new Set(layers)]).toEqual(['context', 'meaning', 'anchor'].slice(0, index + 1));
      const local = new Set(Array.from(img.querySelectorAll('[id]'), (el) => el.id));
      for (const [, id] of img.innerHTML.matchAll(/url\(#([^)]+)\)/g)) {
        expect(local.has(id!)).toBe(true);
      }
    });
  });

  it.each(HOUSEHOLD_KEYS)('loads all three scoped hint stages for %s', async (key) => {
    const { container } = render(
      <>
        {([0, 1, 2] as const).map((stage) => (
          <SemanticWordIllustration key={stage} visual={visual(key)} locale="he" hintStage={stage} />
        ))}
      </>,
    );
    await waitFor(() => expect(container.querySelectorAll('[data-household]')).toHaveLength(3));
    const ids = Array.from(container.querySelectorAll('[id]'), (node) => node.id);
    expect(new Set(ids).size).toBe(ids.length);
    screen.getAllByRole('img', { name: 'איור' }).forEach((image, index) => {
      expect(image).toHaveAttribute('data-atelier');
      const layers = Array.from(image.querySelectorAll('[data-visual-layer]'), (el) =>
        el.getAttribute('data-visual-layer'),
      );
      expect([...new Set(layers)]).toEqual(['context', 'meaning', 'anchor'].slice(0, index + 1));
      const local = new Set(Array.from(image.querySelectorAll('[id]'), (el) => el.id));
      for (const [, id] of image.innerHTML.matchAll(/url\(#([^)]+)\)/g)) expect(local.has(id!)).toBe(true);
    });
  });

  it('restarts a deliberate gesture independently, then releases it', () => {
    vi.useFakeTimers();
    render(<SemanticWordIllustration visual={visual('nature.bird')} locale="es" />);
    const button = screen.getByRole('button', { name: /Una ilustración/ });
    const image = screen.getByRole('img');
    for (let count = 0; count < 2; count++) {
      fireEvent.click(button);
      expect(image).not.toHaveAttribute('data-activated');
      act(() => vi.advanceTimersByTime(25));
      expect(image).toHaveAttribute('data-activated');
      expect(image).not.toHaveAttribute('data-exploring');
    }
    act(() => vi.advanceTimersByTime(1600));
    expect(image).not.toHaveAttribute('data-activated');
  });

  it('avoids nested buttons, hidden controls and inactive replay buttons', () => {
    const word = visual('nature.cat');
    const { container, rerender } = render(
      <button type="button">
        <SemanticWordIllustration visual={word} locale="en" size="thumbnail" />
      </button>,
    );
    expect(container.querySelector('button button')).not.toBeInTheDocument();
    rerender(<SemanticWordIllustration visual={word} locale="en" decorative />);
    expect(screen.queryByRole('button')).toBeNull();
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    rerender(<SemanticWordIllustration key="still" visual={word} locale="en" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('img')).toHaveAttribute('data-atelier');
  });
});
