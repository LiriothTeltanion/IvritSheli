import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HEBREW_STROKES, WRITING_LINES } from './hebrewLetterStrokes';
import { HebrewStrokeViewer } from './HebrewStrokeViewer';
import { judgeTrace, strokeLength, strokePoints, type Point } from './strokeTracing';

const LETTERS = 'אבגדהוזחטיכלמנסעפצקרשתךםןףץ';
const SCRIPTS = ['print', 'cursive'] as const;

describe('letter shapes', () => {
  it('has all 27 forms in both scripts, inside the writing box', () => {
    expect(Object.values(HEBREW_STROKES).map((data) => data.letter).join('')).toBe(LETTERS);
    for (const data of Object.values(HEBREW_STROKES)) {
      for (const script of SCRIPTS) {
        const { outline, strokes } = data[script];
        expect(outline.startsWith('M') && outline.endsWith('Z')).toBe(true);
        expect(strokes.length).toBeGreaterThan(0);
        expect(strokes.length).toBeLessThanOrEqual(3);
        for (const stroke of strokes) {
          expect(strokeLength(strokePoints(stroke.d))).toBeGreaterThan(12);
          for (const [x, y] of strokePoints(stroke.d)) expect(x > 5 && x < 95 && y > 5 && y < 95).toBe(true);
        }
      }
    }
  });

  it('numbers the strokes of a letter without piling the numbers up', () => {
    for (const data of Object.values(HEBREW_STROKES)) {
      for (const script of SCRIPTS) {
        const labels = data[script].strokes.map((stroke) => stroke.label);
        labels.forEach((label, index) => labels.slice(index + 1).forEach((other) => {
          expect(Math.hypot(label[0] - other[0], label[1] - other[1]), data.letter).toBeGreaterThan(9);
        }));
      }
    }
  });

  it('lets only the letters that do so leave the writing lines', () => {
    const reach = (letter: string): { top: number; bottom: number } => {
      const ys = Object.values(HEBREW_STROKES).find((data) => data.letter === letter)!.print.strokes.flatMap((stroke) => strokePoints(stroke.d).map(([, y]) => y));
      return { top: Math.min(...ys), bottom: Math.max(...ys) };
    };
    expect(reach('ל').top).toBeLessThan(WRITING_LINES.print.top - 5);
    for (const letter of 'ךןףץק') expect(reach(letter).bottom, letter).toBeGreaterThan(WRITING_LINES.print.base + 10);
    for (const letter of 'אבדהכםרת') expect(reach(letter).bottom, letter).toBeLessThanOrEqual(WRITING_LINES.print.base + 1);
    expect(reach('י').bottom).toBeLessThan(WRITING_LINES.print.base - 10);
  });
});

describe('tracing', () => {
  const stroke = HEBREW_STROKES.resh!.print.strokes[0]!;
  const path = strokePoints(stroke.d);
  const shaky = path.map(([x, y], index): Point => [x + (index % 2 ? 2 : -2), y + 1.5]);

  it('accepts a human line, notices the wrong direction and refuses another shape', () => {
    expect(judgeTrace(shaky, stroke.d)).toBe('good');
    expect(judgeTrace([...shaky].reverse(), stroke.d)).toBe('reversed');
    expect(judgeTrace([[10, 10], [90, 90]], stroke.d)).toBe('retry');
    expect(judgeTrace(shaky.slice(0, 2), stroke.d)).toBe('retry');
    expect(judgeTrace([[50, 50]], stroke.d)).toBe('retry');
  });

  it('accepts every letter drawn as shown', () => {
    for (const data of Object.values(HEBREW_STROKES)) {
      for (const script of SCRIPTS) {
        for (const item of data[script].strokes) expect(judgeTrace(strokePoints(item.d), item.d), data.letter).toBe('good');
      }
    }
  });

  it('takes a letter stroke by stroke with the pointer', () => {
    const { container } = render(<HebrewStrokeViewer letterKey="he" letter="ה" letterName="He" locale="en" />);
    expect(screen.getByRole('status')).toHaveTextContent('2 strokes, in this order.');
    fireEvent.click(screen.getByRole('button', { name: 'Trace it myself' }));
    const draw = (index: number): void => {
      const svg = container.querySelector('.stroke-viewer__svg')!;
      svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
      const points = strokePoints(HEBREW_STROKES.he!.print.strokes[index]!.d);
      points.forEach(([clientX, clientY], step) => fireEvent(svg, new MouseEvent(step ? 'pointermove' : 'pointerdown', { bubbles: true, clientX, clientY })));
      fireEvent(svg, new MouseEvent('pointerup', { bubbles: true }));
    };
    expect(screen.getByRole('status')).toHaveTextContent('Stroke 1 of 2');
    draw(1);
    expect(screen.getByRole('status')).toHaveTextContent('Close.');
    draw(0);
    expect(screen.getByRole('status')).toHaveTextContent('Stroke 2 of 2');
    draw(1);
    expect(screen.getByRole('status')).toHaveTextContent('That is how it is written!');
  });
});

describe('HebrewStrokeViewer', () => {
  it('shows the real letter of the chosen script, and never another letter', () => {
    const { container } = render(<HebrewStrokeViewer letterKey="het" letter="ח" letterName="Het" locale="es" />);
    const ghost = (): string | null => container.querySelector('.stroke-ghost')!.getAttribute('d');
    expect(ghost()).toBe(HEBREW_STROKES.het!.print.outline);
    expect(container.querySelectorAll('.stroke-order-badge')).toHaveLength(2);
    fireEvent.click(screen.getByRole('tab', { name: 'Cursiva (Ktav)' }));
    expect(ghost()).toBe(HEBREW_STROKES.het!.cursive.outline);
  });
});
