// Module: semantic word illustration
// Purpose: Render detailed, exact-meaning A0 scenes from the shared visual recipe catalog.

import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../usePrefersReducedMotion';
import { isLivingSceneKey, SCENE_PLAYBACK_COPY } from '../visuals/livingScenePilot';
import { LivingScenePilot } from './semantic-scenes/LivingScenePilot';
import type { DictionaryVisual, Locale } from '../types';
import {
  getA0VisualRecipe,
  isA0SemanticVisualKey,
  type A0VisualKey,
} from '../visuals/a0VisualRecipes';
import { ActionScene } from './semantic-scenes/ActionScenes';
import { AutonomyScene } from './semantic-scenes/AutonomyScenes';
import { BureaucracyScene } from './semantic-scenes/BureaucracyScenes';
import { CommunicationScene } from './semantic-scenes/CommunicationScenes';
import { CoreDailyScene } from './semantic-scenes/CoreDailyScenes';
import { CoreGreetingTimeScene } from './semantic-scenes/CoreGreetingTimeScenes';
import { FamilyPlaceScene } from './semantic-scenes/FamilyPlaceScenes';
import { FamilyRelationshipScene } from './semantic-scenes/FamilyRelationshipScenes';
import { FoodHomeScene } from './semantic-scenes/FoodHomeScenes';
import { GreetingTimeScene } from './semantic-scenes/GreetingTimeScenes';
import { HealthScene } from './semantic-scenes/HealthScenes';
import { HousingScene } from './semantic-scenes/HousingScenes';
import { NatureScene } from './semantic-scenes/NatureScenes';
import { NumberScene } from './semantic-scenes/NumberScenes';
import { RegisterScene } from './semantic-scenes/RegisterScenes';
import { ServicesScene } from './semantic-scenes/ServicesScenes';
import { ShoppingScene } from './semantic-scenes/ShoppingScenes';
import { TransportScene } from './semantic-scenes/TransportScenes';
import { WeatherScene } from './semantic-scenes/WeatherScenes';
import { WorkScene } from './semantic-scenes/WorkScenes';
import {
  SemanticSceneFrame as SceneFrame,
  SemanticSceneVignette as SceneVignette,
  semanticRampVariables,
} from './semantic-scenes/SemanticScenePrimitives';
import { spatialFamilyFor } from '../visuals/sceneSetting';
import { isHouseholdKey } from './semantic-scenes/atelier/householdKeys';
import { pickIllustration } from './semantic-scenes/atelier/catalog';
import './semantic-scenes/atelier/detail.css';
import './semantic-word-illustration.css';
import './living-scene-pilot.css';
import './semantic-scenes/atelier/motion.css';

export type SemanticIllustrationSize = 'thumbnail' | 'card' | 'hero';
export type SemanticHintStage = 0 | 1 | 2;

interface SemanticWordIllustrationProps {
  visual: DictionaryVisual;
  locale: Locale;
  className?: string;
  size?: SemanticIllustrationSize;
  hintStage?: SemanticHintStage;
  decorative?: boolean;
}

type SemanticMotionCue =
  | 'ask'
  | 'answer'
  | 'request'
  | 'explain'
  | 'person-action'
  | 'place-reveal'
  | 'comparison'
  | 'object-focus'
  | 'exchange'
  | 'direction'
  | 'quantity-time';

type SemanticMotionDirection = 'left' | 'right' | 'neutral';

function motionCueFor(visualKey: A0VisualKey, template: ReturnType<typeof getA0VisualRecipe>['template']): SemanticMotionCue {
  if (visualKey === 'communication.ask') return 'ask';
  if (visualKey === 'communication.answer') return 'answer';
  if (visualKey === 'communication.request') return 'request';
  if (visualKey === 'communication.explain') return 'explain';
  if (template === 'person-action') return 'person-action';
  if (template === 'place') return 'place-reveal';
  if (template === 'comparison-state') return 'comparison';
  return template;
}

function motionDirectionFor(visualKey: A0VisualKey): SemanticMotionDirection {
  if (visualKey === 'transport.left' || visualKey === 'time.yesterday') return 'left';
  if (visualKey === 'transport.right' || visualKey === 'time.tomorrow') return 'right';
  return 'neutral';
}

// The third lesson is fetched on its first matching word. Keep the original
// synchronous illustration visible while loading, or if a cached app is offline.
const HouseholdScene = lazy(async () => {
  try {
    return await import('./semantic-scenes/atelier/household');
  } catch {
    return { default: ({ fallback }: { fallback: React.JSX.Element }) => fallback };
  }
});

function ReviewedScene({
  visualKey,
  hintStage,
  sceneId,
}: {
  visualKey: A0VisualKey;
  hintStage: SemanticHintStage;
  sceneId: string;
}): React.JSX.Element {
  /*
   * A scene that models a material with a gradient needs an id of its own:
   * `url(#…)` resolves against the whole document, and the QA gallery mounts the
   * same scene several times on one page, so a fixed id would make every copy
   * read the first one's definition.
   *
   * Passed as one object rather than as a fresh literal per call, so the modules
   * that do not model a material yet keep their current signature instead of all
   * twenty having to declare a prop they ignore.
   */
  const Illustration = pickIllustration(visualKey);
  if (Illustration) return <Illustration sceneId={sceneId} hintStage={hintStage} />;
  const original = <OriginalScene visualKey={visualKey} hintStage={hintStage} sceneId={sceneId} />;
  if (!isHouseholdKey(visualKey)) return original;
  return (
    <Suspense fallback={original}>
      <HouseholdScene visualKey={visualKey} hintStage={hintStage} sceneId={sceneId} fallback={original} />
    </Suspense>
  );
}

function OriginalScene({visualKey, hintStage, sceneId}: {
  visualKey: A0VisualKey;
  hintStage: SemanticHintStage;
  sceneId: string;
}) {
  const props = { visualKey, hintStage, sceneId };
  const scene = FamilyRelationshipScene(props)
    ?? CoreGreetingTimeScene(props)
    ?? CoreDailyScene(props)
    ?? GreetingTimeScene(props)
    ?? FamilyPlaceScene(props)
    ?? FoodHomeScene(props)
    ?? NumberScene(props)
    ?? NatureScene(props)
    ?? WeatherScene(props)
    ?? TransportScene(props)
    ?? HealthScene(props)
    ?? ShoppingScene(props)
    ?? ActionScene(props)
    ?? CommunicationScene(props)
    ?? WorkScene(props)
    ?? AutonomyScene(props)
    ?? RegisterScene(props)
    ?? ServicesScene(props)
    ?? HousingScene(props)
    ?? BureaucracyScene(props);
  if (!scene) {
    throw new Error(`Missing semantic scene renderer for ${visualKey}`);
  }
  return scene;
}

export function hasSemanticWordIllustration(key: string): boolean {
  return isA0SemanticVisualKey(key);
}

export { isPaintedLeadScene, SCHEMATIC_SCENE_KEYS } from '../visuals/sceneSetting';

/** Longer than the slowest press-triggered animation (820 ms), so none is cut off. */
const EXPLORE_MS = 1200;
/** The slow at-rest pass that follows the press motion when a scene wakes: 1.2 + 3.6 s, under WCAG 2.2.2's five. */
const AWAKE_MS = 3600;

function SemanticSceneCanvas({
  visual,
  locale,
  className = '',
  size = 'card',
  hintStage = 2,
  decorative = false,
  playbackRun = 0,
  onExplore,
}: SemanticWordIllustrationProps & {
  playbackRun?: number;
  onExplore?: () => void;
}): React.JSX.Element | null {
  const titleId = useId();
  /*
   * A press or a click plays the same finite motion a mouse gets on hover. Fingers have no hover, so before this
   * a learner on a phone never saw any of the 234 non-living scenes move. The attribute only names the moment;
   * every rule it triggers sits inside prefers-reduced-motion: no-preference, so reduced motion stays still.
   */
  const [exploring, setExploring] = useState(false);
  // A deliberate click, tap or keyboard activation is a different gesture
  // from passively entering the viewport. Keep its timer independent of
  // the original visibility observer so rapid repeats restart cleanly.
  const [activated, setActivated] = useState<string | null>(null);
  const restart = useRef<number | undefined>(undefined);
  const finish = useRef<number | undefined>(undefined);
  const activate = (): void => {
    window.clearTimeout(restart.current);
    window.clearTimeout(finish.current);
    setActivated(null);
    restart.current = window.setTimeout(() => {
      setActivated(visual.key);
      finish.current = window.setTimeout(() => setActivated(null), 1600);
    }, 20);
  };
  useEffect(() => () => {
    window.clearTimeout(restart.current);
    window.clearTimeout(finish.current);
  }, []);
  useEffect(() => {
    if (!exploring) return undefined;
    const timer = window.setTimeout(() => setExploring(false), EXPLORE_MS);
    return () => window.clearTimeout(timer);
  }, [exploring]);
  /*
   * Alive at rest: each time at least half of a card or hero scene comes into view it wakes once — the press motion
   * first, so every teaching part moves, then the slow at-rest pass — and is still again after 4.8 s. Thumbnails are
   * skipped (a dictionary page shows dozens at once) and so is reduced motion, where the CSS rules never apply anyway.
   */
  const svgRef = useRef<SVGSVGElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    const node = svgRef.current;
    if (!node || size === 'thumbnail' || reducedMotion || typeof IntersectionObserver === 'undefined') return undefined;
    let timers: number[] = [];
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry || entry.intersectionRatio < 0.5) return;
      timers.forEach((timer) => window.clearTimeout(timer));
      setAwake(false);
      setExploring(true);
      timers = [
        window.setTimeout(() => setAwake(true), EXPLORE_MS),
        window.setTimeout(() => setAwake(false), EXPLORE_MS + AWAKE_MS),
      ];
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [size, reducedMotion, visual.key, decorative]);
  const explore = (): void => {
    onExplore?.();
    // Drop the attribute for about a frame so a second press restarts the motion instead of being ignored.
    // A timer rather than requestAnimationFrame, which never fires in a background tab.
    setExploring(false);
    window.setTimeout(() => setExploring(true), 16);
  };
  if (!isA0SemanticVisualKey(visual.key)) return null;
  const recipe = getA0VisualRecipe(visual.key);
  const sceneCategory = visual.key.split('.', 1)[0];
  const spatialFamily = spatialFamilyFor(recipe.setting, recipe.template);
  const motionCue = motionCueFor(visual.key, recipe.template);
  const motionDirection = motionDirectionFor(visual.key);
  const title = visual.alt[locale] || visual.alt.en || visual.alt.es || visual.alt.he;
  /*
   * Diagrams are never ramped: there the schema is what teaches, and modelling
   * a kinship marker or a numeral in three tones only blurs it. Thumbnails are
   * not ramped either — a gradient across a 96 px shape is invisible, and the
   * exhaustive QA matrix mounts hundreds of them at once.
   */
  const ramped = spatialFamily !== 'diagram' && size !== 'thumbnail';

  const layered = isHouseholdKey(visual.key) || Boolean(pickIllustration(visual.key));
  const interactive = layered && !decorative && size !== 'thumbnail' && !reducedMotion;
  const artwork = (
    <svg
      ref={svgRef}
      data-atelier={layered ? '' : undefined}
      data-activated={interactive && activated === visual.key ? '' : undefined}
      className={`semantic-art semantic-art--${size} ${className}`.trim()}
      style={semanticRampVariables(titleId, ramped)}
      viewBox="0 0 240 180"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-labelledby={decorative ? undefined : titleId}
      data-visual-id={visual.key}
      data-visual-detail="semantic"
      data-art-direction="editorial-atlas"
      data-scene-category={sceneCategory}
      data-scene-setting={recipe.setting}
      data-scene-template={recipe.template}
      data-spatial-family={spatialFamily}
      data-size={size}
      data-hint-stage={hintStage}
      data-motion-profile={recipe.template}
      data-motion-cue={motionCue}
      data-motion-direction={motionDirection}
      data-living-scene={isLivingSceneKey(visual.key) ? 'editorial-v1' : undefined}
      data-exploring={exploring ? '' : undefined}
      data-awake={awake ? '' : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') onExplore?.();
      }}
      onPointerDown={interactive || reducedMotion ? undefined : explore}
      focusable="false"
    >
      {!decorative && <title id={titleId}>{title}</title>}
      {isLivingSceneKey(visual.key) ? (
        <g key={`${visual.key}-${playbackRun}`} data-living-play={playbackRun > 0 ? 'true' : undefined}>
          <LivingScenePilot visualKey={visual.key} sceneId={titleId} hintStage={hintStage} />
        </g>
      ) : (
        <>
          <SceneFrame
            hintStage={hintStage}
            sceneId={titleId}
            template={recipe.template}
            spatialFamily={spatialFamily}
            ramped={ramped}
          />
          <ReviewedScene visualKey={visual.key} hintStage={hintStage} sceneId={titleId} />
          <SceneVignette sceneId={titleId} />
        </>
      )}
    </svg>
  );
  if (!interactive) return artwork;
  // A button gives touch, mouse, Enter and Space the same activation. Keeping
  // it outside thumbnails avoids nesting controls inside dictionary buttons.
  return (
    <button
      type="button"
      className="atelier-trigger"
      aria-label={SCENE_PLAYBACK_COPY[locale].play + ' · ' + title}
      onClick={activate}
    >
      {artwork}
    </button>
  );
}

/** Only large, non-decorative scenes own controls. Thumbnail artwork is often
 * inside a word button, where adding another button would create invalid HTML.
 * A fresh keyed scene restarts finite CSS motion without timers or global IDs. */
function LivingScenePlayer(props: SemanticWordIllustrationProps): React.JSX.Element {
  const [playbackRun, setPlaybackRun] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const copy = SCENE_PLAYBACK_COPY[props.locale];
  const replay = (): void => {
    if (!reducedMotion) setPlaybackRun((previous) => previous + 1);
  };
  return (
    <span className="scene-player" dir={props.locale === 'he' ? 'rtl' : 'ltr'}>
      <SemanticSceneCanvas {...props} playbackRun={reducedMotion ? 0 : playbackRun} onExplore={replay} />
      {reducedMotion ? <span className="scene-player__still">{copy.still}</span> : (
        <button className="scene-player__replay" type="button" onClick={replay} title={copy.detail}>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M4 7a6.5 6.5 0 1 1-.4 5M4 3v4h4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {copy.play}
        </button>
      )}
    </span>
  );
}

export function SemanticWordIllustration(props: SemanticWordIllustrationProps): React.JSX.Element | null {
  return isLivingSceneKey(props.visual.key) && props.size === 'hero' && !props.decorative
    ? <LivingScenePlayer key={props.visual.key} {...props} />
    : <SemanticSceneCanvas {...props} />;
}
