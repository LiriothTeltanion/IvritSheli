// Module: painted word illustration
// Purpose: Show the painting of a word, bring it to life for a few seconds, and fall back to the drawn scene.
// Notes: The painting never carries the meaning alone. Its alternative text is the dictionary's reviewed one, and
//        every movement is finite and lives in painted-word.css inside prefers-reduced-motion: no-preference.

import { useEffect, useRef, useState } from 'react';
import type { DictionaryVisual, Locale } from '../types';
import { usePrefersReducedMotion } from '../usePrefersReducedMotion';
import { SCENE_PLAYBACK_COPY } from '../visuals/livingScenePilot';
import { playPainting } from '../visuals/paintedMotion';
import { hasWater, paintedClip, paintedSource, type PaintedWordScene } from '../visuals/paintedWords';
import type { SemanticHintStage, SemanticIllustrationSize } from './SemanticWordIllustration';
import { PaintedWordEffect } from './PaintedWordEffect';
import './painted-word.css';

interface PaintedWordProps {
  visual: DictionaryVisual;
  scene: PaintedWordScene;
  locale: Locale;
  className: string;
  size: SemanticIllustrationSize;
  hintStage: SemanticHintStage;
  decorative: boolean;
  onMissing: () => void;
}

/** One pass of the camera and the effect. Under the five seconds of WCAG 2.2.2, so no pause control is needed. */
const PLAY_MS = 4600;
/** How long the mouse rests on a card before it plays. */
const HOVER_INTENT_MS = 90;
/** On a slow connection the still picture waits this long for its clip before giving up. */
const CLIP_WAIT_MS = 12000;

export function PaintedWord({
  visual,
  scene,
  locale,
  className,
  size,
  hintStage,
  decorative,
  onMissing,
}: PaintedWordProps): React.JSX.Element {
  const title = visual.alt[locale] || visual.alt.en || visual.alt.es || visual.alt.he;
  const reducedMotion = usePrefersReducedMotion();
  const still = reducedMotion;
  const frameRef = useRef<HTMLSpanElement>(null);
  // Each run gets a number: a new number remounts the moving parts, which restarts them cleanly.
  const [run, setRun] = useState(0);
  const [requested, setPlaying] = useState(false);
  // A live preference change must also stop JS animation and video. CSS
  // alone cannot stop the shared renderer or prevent an early hint reveal.
  const canMove = !still && hintStage === 2;
  const playing = requested && canMove;
  const playingRef = useRef(false);
  playingRef.current = playing;
  // A page shows dozens of thumbnails, so they never start by themselves: only the pointer or the keyboard wakes them.
  const quiet = !canMove || size === 'thumbnail';
  // A clip that cannot load leaves the painting to move on its own.
  const [clipFailed, setClipFailed] = useState(false);
  const [clipReady, setClipReady] = useState(false);
  const clip = !canMove || clipFailed ? undefined : paintedClip(visual.key);
  const imageRef = useRef<HTMLImageElement>(null);
  const livingRef = useRef<HTMLCanvasElement>(null);

  const play = (): void => {
    if (!canMove) return;
    setRun((previous) => previous + 1);
    setClipReady(false);
    setPlaying(true);
  };

  useEffect(() => {
    if (!canMove) setPlaying(false);
  }, [canMove]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setTimeout(() => setPlaying(false), clip && !clipReady ? CLIP_WAIT_MS : PLAY_MS);
    return () => window.clearTimeout(timer);
  }, [playing, run, clip, clipReady]);

  // The canvas exists only while the scene plays, so a page of resting cards costs no more than its pictures.
  useEffect(() => {
    if (!playing || clip || hintStage !== 2 || !imageRef.current || !livingRef.current) return undefined;
    const image = imageRef.current;
    const target = livingRef.current;
    // An intersection event can arrive before the lazy image is decoded.
    // Attach to this exact run and release both the listener and texture on replay.
    let stop: (() => void) | undefined;
    const start = (): void => {
      if (!image.naturalWidth) return;
      stop = playPainting({
        image, target,
        focus: [scene.x / 100, scene.y / 100],
        water: hasWater(visual.key),
        duration: PLAY_MS / 1000,
      });
    };
    if (image.complete) start();
    else image.addEventListener('load', start, { once: true });
    return () => {
      image.removeEventListener('load', start);
      stop?.();
    };
  }, [playing, run, clip, hintStage, scene.x, scene.y, visual.key]);

  // Mouse and keyboard wake the scene through whatever control holds it; a touch uses the press itself.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !canMove) return undefined;
    const host = frame.closest<HTMLElement>('button, a') ?? frame;
    let intent = 0;
    const wake = (): void => {
      setClipReady(false);
      setRun((previous) => previous + 1);
      setPlaying(true);
    };
    const enter = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse' || playingRef.current) return;
      // A pointer that only crosses the card does not start it.
      window.clearTimeout(intent);
      intent = window.setTimeout(wake, HOVER_INTENT_MS);
    };
    const leave = (): void => window.clearTimeout(intent);
    const focus = (): void => {
      if (host.matches(':focus-visible') && !playingRef.current) wake();
    };
    host.addEventListener('pointerenter', enter);
    host.addEventListener('pointerleave', leave);
    host.addEventListener('focus', focus);
    return () => {
      window.clearTimeout(intent);
      host.removeEventListener('pointerenter', enter);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('focus', focus);
    };
  }, [canMove, visual.key]);

  // A card plays once each time at least half of it comes into view.
  useEffect(() => {
    const node = frameRef.current;
    if (!node || quiet || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry || entry.intersectionRatio < 0.5) return;
      setRun((previous) => previous + 1);
      setClipReady(false);
      setPlaying(true);
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [quiet, visual.key]);

  const interactive = !decorative && !quiet;
  const artwork = (
    <span
      ref={frameRef}
      className={`semantic-art semantic-art--${size} painted-word ${className}`.trim()}
      style={{ '--focus-x': `${scene.x}%`, '--focus-y': `${scene.y}%` } as React.CSSProperties}
      data-visual-id={visual.key}
      data-visual-detail="painted"
      data-size={size}
      data-hint-stage={hintStage}
      data-effect={scene.effect}
      data-playing={playing ? '' : undefined}
      data-clip={clip ? (clipReady ? 'ready' : 'waiting') : undefined}
      onPointerDown={interactive || !canMove ? undefined : play}
    >
      <span className="painted-word__camera" key={`camera-${run}`}>
        <img
          ref={imageRef}
          src={paintedSource(visual.key, size === 'thumbnail' ? 'small' : 'large')}
          alt={decorative ? '' : title}
          width={size === 'thumbnail' ? 264 : 720}
          height={size === 'thumbnail' ? 198 : 540}
          loading={size === 'hero' ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onError={onMissing}
        />
        {!clip && playing && hintStage === 2 && <canvas className="painted-word__living" ref={livingRef} aria-hidden="true" />}
        {clip && playing && hintStage === 2 && (
          <video
            className="painted-word__clip"
            src={clip}
            muted
            autoPlay
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={() => setClipReady(true)}
            onError={() => setClipFailed(true)}
          />
        )}
      </span>
      {!still && !clip && hintStage === 2 && playing && (
        <PaintedWordEffect key={`effect-${run}`} scene={scene} />
      )}
    </span>
  );

  if (!interactive) return artwork;
  return (
    <button
      type="button"
      className="atelier-trigger"
      aria-label={`${SCENE_PLAYBACK_COPY[locale].play} · ${title}`}
      onClick={play}
    >
      {artwork}
    </button>
  );
}
