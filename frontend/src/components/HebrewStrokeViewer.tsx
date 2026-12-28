// Module: Hebrew Stroke Viewer
// Purpose: Show how each print and handwritten letter is written, and let the learner trace it.
// Author: Kevin "Lirioth" Cusnir
// Date: 2026-08-20, redrawn 2026-12-28 | TZ: Asia/Jerusalem
// Notes: The pen never draws a shape of its own. Each stroke uncovers part of the real letter through a mask, so what the
//        learner ends up looking at is always the true form.

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { Locale } from '../types';
import { Icon } from './Icon';
import { HEBREW_STROKES, WRITING_LINES, type LetterScript } from './hebrewLetterStrokes';
import { judgeTrace, strokeLength, strokePoints, type Point, type TraceResult } from './strokeTracing';
import './hebrew-stroke-viewer.css';

interface HebrewStrokeViewerProps {
  letterKey: string;
  letter: string;
  letterName: string;
  locale: Locale;
}

/** Seconds a stroke takes: long lines take longer, as they do by hand. */
const PEN_UNITS_PER_SECOND = 75;
const PAUSE = 0.25;

const COPY = {
  en: {
    title: 'How it is written', print: 'Print (Dfus)', cursive: 'Cursive (Ktav)', scriptMode: 'Script style',
    replay: 'Watch again', trace: 'Trace it myself', watch: 'Back to watching',
    strokes: (count: number) => (count === 1 ? 'One stroke, without lifting the pen.' : `${count} strokes, in this order.`),
    start: (order: number, total: number) => (total === 1 ? 'Start at number 1 and follow the arrow.' : `Stroke ${order} of ${total}: start at its number and follow the arrow.`),
    retry: 'Close. Start at the number and stay inside the letter.',
    reversed: 'The shape is right. Now start from the number.',
    done: 'That is how it is written!', again: 'Trace again', surface: 'Trace the letter here',
  },
  es: {
    title: 'Cómo se escribe', print: 'Molde (Dfus)', cursive: 'Cursiva (Ktav)', scriptMode: 'Tipo de letra',
    replay: 'Ver otra vez', trace: 'Trazarla yo', watch: 'Volver a mirar',
    strokes: (count: number) => (count === 1 ? 'Un solo trazo, sin levantar el lápiz.' : `${count} trazos, en este orden.`),
    start: (order: number, total: number) => (total === 1 ? 'Empieza en el número 1 y sigue la flecha.' : `Trazo ${order} de ${total}: empieza en su número y sigue la flecha.`),
    retry: 'Casi. Empieza en el número y no te salgas de la letra.',
    reversed: 'La forma está bien. Ahora empieza desde el número.',
    done: '¡Así se escribe!', again: 'Trazar otra vez', surface: 'Traza la letra aquí',
  },
  he: {
    title: 'איך כותבים', print: 'דפוס', cursive: 'כתב יד', scriptMode: 'סוג כתב',
    replay: 'לראות שוב', trace: 'לכתוב בעצמי', watch: 'חזרה לצפייה',
    strokes: (count: number) => (count === 1 ? 'קו אחד, בלי להרים את העט.' : `${count} קווים, בסדר הזה.`),
    start: (order: number, total: number) => (total === 1 ? 'מתחילים במספר 1 והולכים אחרי החץ.' : `קו ${order} מתוך ${total}: מתחילים במספר והולכים אחרי החץ.`),
    retry: 'כמעט. מתחילים במספר ונשארים בתוך האות.',
    reversed: 'הצורה נכונה. עכשיו מתחילים מהמספר.',
    done: 'ככה כותבים!', again: 'לכתוב שוב', surface: 'כאן כותבים את האות',
  },
} as const;

export function HebrewStrokeViewer({ letterKey, letter, letterName, locale }: HebrewStrokeViewerProps): React.JSX.Element {
  const scope = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const copy = COPY[locale];
  const [script, setScript] = useState<LetterScript>('print');
  const [run, setRun] = useState(0);
  const [tracing, setTracing] = useState(false);
  const [traced, setTraced] = useState(0);
  const [verdict, setVerdict] = useState<TraceResult | null>(null);
  const [line, setLine] = useState<Point[]>([]);
  const drawing = useRef<Point[] | null>(null);
  const surface = useRef<SVGSVGElement>(null);

  const form = (HEBREW_STROKES[letterKey] ?? HEBREW_STROKES.alef!)[script];
  const lines = WRITING_LINES[script];
  const total = form.strokes.length;
  const finished = tracing && traced >= total;

  /** When each stroke begins and how long it takes, one after the other. */
  const timing = useMemo(() => {
    let clock = 0.3;
    return form.strokes.map((stroke) => {
      const seconds = 0.35 + strokeLength(strokePoints(stroke.d)) / PEN_UNITS_PER_SECOND;
      const begin = clock;
      clock += seconds + PAUSE;
      return { begin, seconds };
    });
  }, [form]);
  const last = timing.at(-1);

  const startOver = (): void => {
    drawing.current = null;
    setTraced(0);
    setVerdict(null);
    setLine([]);
    setRun((current) => current + 1);
  };
  useEffect(startOver, [letterKey, script, tracing]);

  const pointAt = (event: React.PointerEvent): Point => {
    const box = surface.current!.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100];
  };
  const finishLine = (): void => {
    const drawn = drawing.current;
    drawing.current = null;
    const stroke = form.strokes[traced];
    if (!drawn || !stroke) return;
    const result = judgeTrace(drawn, stroke.d);
    setVerdict(result);
    setLine([]);
    if (result === 'good') setTraced((current) => current + 1);
  };

  const message = !tracing ? copy.strokes(total)
    : finished ? copy.done
      : verdict === 'retry' || verdict === 'reversed' ? copy[verdict]
        : copy.start(traced + 1, total);
  const shown = (index: number): boolean => !tracing || index < traced;

  return (
    <div className="stroke-viewer" role="group" aria-label={`${copy.title}: ${letterName}`}>
      <div className="stroke-viewer__header">
        <span className="stroke-viewer__title"><Icon name="sparkles" size={14} /><span>{copy.title}</span></span>
        <div className="stroke-viewer__modes" role="tablist" aria-label={copy.scriptMode}>
          {(['print', 'cursive'] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={script === option}
              className={`stroke-viewer__mode-btn ${script === option ? 'is-active' : ''}`}
              onClick={() => setScript(option)}
            >
              {copy[option]}
            </button>
          ))}
        </div>
      </div>

      <div className={`stroke-viewer__canvas-container is-${script} ${finished ? 'is-done' : ''}`}>
        <svg
          key={`${letterKey}-${script}-${run}`}
          ref={surface}
          className={`stroke-viewer__svg is-${script} ${tracing ? 'is-tracing' : 'is-watching'}`}
          viewBox="0 0 100 100"
          role="img"
          aria-label={tracing ? `${copy.surface}: ${letterName} (${letter})` : `${letterName} (${letter}) - ${copy[script]}`}
          {...(tracing && !finished ? {
            onPointerDown: (event: React.PointerEvent<SVGSVGElement>) => {
              event.currentTarget.setPointerCapture?.(event.pointerId);
              drawing.current = [pointAt(event)];
              setVerdict(null);
              setLine(drawing.current);
            },
            onPointerMove: (event: React.PointerEvent<SVGSVGElement>) => {
              if (!drawing.current) return;
              drawing.current = [...drawing.current, pointAt(event)];
              setLine(drawing.current);
            },
            onPointerUp: finishLine,
            onPointerCancel: () => { drawing.current = null; setLine([]); },
          } : {})}
        >
          <defs>
            <linearGradient id={`${scope}-ink`} x1="20" y1="5" x2="80" y2="95" gradientUnits="userSpaceOnUse">
              <stop offset="0%" className="stroke-ink__start" />
              <stop offset="45%" className="stroke-ink__middle" />
              <stop offset="100%" className="stroke-ink__end" />
            </linearGradient>
            <marker id={`${scope}-arrow`} viewBox="0 0 6 6" refX="3.6" refY="3" markerWidth="4.6" markerHeight="4.6" orient="auto">
              <path className="stroke-arrow" d="M0.6 0.6L5.2 3L0.6 5.4Z" />
            </marker>
            {form.strokes.map((stroke, index) => (
              <mask key={stroke.d} id={`${scope}-pen-${index}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
                <path
                  className="stroke-pen"
                  d={stroke.d}
                  pathLength={1}
                  strokeWidth={stroke.width}
                  style={{ animationDelay: `${tracing ? 0 : timing[index]!.begin}s`, animationDuration: `${tracing ? 0.35 : timing[index]!.seconds}s` }}
                />
              </mask>
            ))}
          </defs>

          <line className="stroke-line" x1="6" x2="94" y1={lines.top} y2={lines.top} strokeDasharray="2.5 2.5" />
          <line className="stroke-line stroke-line--base" x1="6" x2="94" y1={lines.base} y2={lines.base} />
          <path className="stroke-ghost" d={form.outline} />

          <g className="stroke-letter">
            {form.strokes.map((stroke, index) => shown(index) && (
              <path key={stroke.d} d={form.outline} fill={`url(#${scope}-ink)`} mask={`url(#${scope}-pen-${index})`} />
            ))}
            {(!tracing || finished) && (
              <path
                className="stroke-letter__whole"
                d={form.outline}
                fill={`url(#${scope}-ink)`}
                style={{ animationDelay: `${tracing || !last ? 0.2 : last.begin + last.seconds}s` }}
              />
            )}
          </g>

          {form.strokes.map((stroke, index) => (!tracing || index === traced) && (
            <path key={`way-${stroke.d}`} className="stroke-way" d={stroke.d} markerEnd={`url(#${scope}-arrow)`} />
          ))}
          {line.length > 1 && <polyline className="stroke-drawn" points={line.map((point) => point.join(',')).join(' ')} />}

          {form.strokes.map((stroke, index) => (!tracing || index === traced) && (
            <g key={`label-${stroke.d}`} className="stroke-order-marker">
              <circle className="stroke-order-badge-bg" cx={stroke.label[0]} cy={stroke.label[1]} r="4.4" />
              <text className="stroke-order-badge" fontSize={5.6} x={stroke.label[0]} y={stroke.label[1]}>{index + 1}</text>
            </g>
          ))}
          {!tracing && form.strokes.map((stroke, index) => (
            <circle
              key={`tip-${stroke.d}`}
              className="stroke-tip"
              r="2.6"
              style={{ offsetPath: `path("${stroke.d}")`, animationDelay: `${timing[index]!.begin}s`, animationDuration: `${timing[index]!.seconds}s` }}
            />
          ))}
        </svg>
      </div>

      <p className={`stroke-viewer__hint ${finished ? 'is-done' : ''}`} role="status">{message}</p>
      <div className="stroke-viewer__controls">
        <button type="button" className="stroke-viewer__play-btn" onClick={startOver}>
          <Icon name={tracing ? 'refresh' : 'play'} size={14} /><span>{tracing ? copy.again : copy.replay}</span>
        </button>
        <button type="button" className="stroke-viewer__play-btn is-main" onClick={() => setTracing((current) => !current)}>
          <Icon name={tracing ? 'play' : 'pencil'} size={14} /><span>{tracing ? copy.watch : copy.trace}</span>
        </button>
      </div>
    </div>
  );
}
