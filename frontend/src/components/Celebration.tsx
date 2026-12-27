// Module: celebration
// Purpose: Play the celebration a learner chose over the page, and show it still, or moving under the pointer, on a tile.
// Notes: It never catches a click or the focus, ends by itself, and does not play when the learner prefers less motion.

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { DEFAULT_PARTY, party } from '../profileStyles';
import { usePrefersReducedMotion } from '../usePrefersReducedMotion';
import { drawParty, PARTY_SECONDS, stillMoment } from '../visuals/partyMotion';
import './profile-styles.css';

const TILE_ZOOM = 2;

function sized(canvas: HTMLCanvasElement): { pen: CanvasRenderingContext2D; width: number; height: number } | null {
  const { clientWidth: width, clientHeight: height } = canvas;
  const pen = canvas.getContext('2d');
  if (!pen || !width || !height) return null;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { pen, width, height };
}

/** Fill the window with one celebration, once. Give it a new `key` to play it again. */
export function Celebration({ partyId, onDone }: { partyId?: string | undefined; onDone?: () => void }): React.JSX.Element | null {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = usePrefersReducedMotion();
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });
  useEffect(() => {
    const design = party(partyId) ?? party(DEFAULT_PARTY)!;
    const stage = still || !canvas.current ? null : sized(canvas.current);
    if (!stage) { done.current?.(); return undefined; }
    const pieces = stage.width < 700 ? 46 : 80;
    let frame = 0;
    let start = 0;
    const step = (now: number): void => {
      start ||= now;
      const time = (now - start) / 1000;
      if (time >= PARTY_SECONDS) { stage.pen.clearRect(0, 0, stage.width, stage.height); done.current?.(); return; }
      drawParty(stage.pen, design, time, stage.width, stage.height, pieces);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [partyId, still]);
  // The app is a layer of its own. Drawing inside it lets a card sit above the party instead of under it.
  const layer = document.querySelector('.app-shell') ?? document.body;
  return still ? null : createPortal(<canvas ref={canvas} className="celebration" aria-hidden="true" />, layer);
}

export function CelebrationTile({ partyId }: { partyId: string }): React.JSX.Element {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = usePrefersReducedMotion();
  useEffect(() => {
    const element = canvas.current;
    const design = party(partyId);
    const stage = element && design ? sized(element) : null;
    if (!element || !design || !stage) return undefined;
    const pieces = design.motion === 'fireworks' ? 60 : 17;
    const rest = stillMoment(design);
    const paint = (time: number): void => drawParty(stage.pen, design, time, stage.width, stage.height, pieces, TILE_ZOOM);
    paint(rest);
    const button = element.closest('button');
    if (still || !button) return undefined;
    let frame = 0;
    const stop = (): void => { cancelAnimationFrame(frame); frame = 0; paint(rest); };
    const play = (): void => {
      if (frame) return;
      let start = 0;
      const step = (now: number): void => {
        start ||= now;
        const time = (now - start) / 1000;
        if (time >= PARTY_SECONDS) { stop(); return; }
        paint(time);
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    button.addEventListener('pointerenter', play);
    button.addEventListener('focus', play);
    button.addEventListener('pointerleave', stop);
    button.addEventListener('blur', stop);
    return () => {
      cancelAnimationFrame(frame);
      button.removeEventListener('pointerenter', play);
      button.removeEventListener('focus', play);
      button.removeEventListener('pointerleave', stop);
      button.removeEventListener('blur', stop);
    };
  }, [partyId, still]);
  return <canvas ref={canvas} className="celebration-tile" aria-hidden="true" />;
}
