// Module: dictionary visual cue
// Purpose: Route every reviewed visual through one semantic renderer with an explicit migration fallback.

import { lazy, Suspense, useState } from 'react';
import type { DictionaryVisual, Locale } from '../types';
import { isA0SemanticVisualKey } from '../visuals/a0VisualRecipes';
import { paintedScene } from '../visuals/paintedWords';
import { CategoryWordIllustration } from './CategoryWordIllustration';
import { PaintedWord } from './PaintedWord';
import type { SemanticHintStage, SemanticIllustrationSize } from './SemanticWordIllustration';

/*
 * The scene layer arrives on demand.
 *
 * Measured from the sourcemap of the production build: the twenty-one
 * hand-authored scene modules were 373 kB of a 763 kB entry chunk — 49% of
 * everything the browser had to download and parse before the sign-in screen
 * could paint, for artwork no first screen draws.
 *
 * This file is the only place that imports the renderer as a value; the other
 * twenty-two references are `import type` and vanish at build time. So one
 * boundary here moves the whole layer, and nothing about how a scene is chosen
 * or drawn changes: `isA0SemanticVisualKey` is a set lookup and stays eager, so
 * the routing decision below is made exactly when it was before.
 */
const SemanticWordIllustration = lazy(async () => ({
  default: (await import('./SemanticWordIllustration')).SemanticWordIllustration,
}));

interface DictionaryVisualCueProps {
  visual: DictionaryVisual | null | undefined;
  locale: Locale;
  className?: string;
  size?: SemanticIllustrationSize;
  hintStage?: SemanticHintStage;
  decorative?: boolean;
  /** Review pages ask for the drawn scene, which is also what a learner sees if a painting cannot load. */
  drawn?: boolean;
}

/**
 * The same element, viewBox and size class the real illustration uses, so the
 * card reserves its exact box and nothing moves when the art lands.
 */
function ScenePlaceholder({
  size,
  className,
}: {
  size: SemanticIllustrationSize;
  className: string;
}): React.JSX.Element {
  return (
    <svg
      className={`semantic-art semantic-art--${size} ${className}`.trim()}
      viewBox="0 0 240 180"
      aria-hidden="true"
      focusable="false"
      data-scene-pending=""
    />
  );
}

export function DictionaryVisualCue({
  visual,
  locale,
  className = '',
  size = 'card',
  hintStage = 2,
  decorative = false,
  drawn = false,
}: DictionaryVisualCueProps): React.JSX.Element | null {
  // Remember which picture failed, so an offline or blocked image brings back the drawn scene for that word only.
  const [missing, setMissing] = useState<string | null>(null);
  if (!visual) return null;
  const scene = paintedScene(visual.key);
  if (scene && !drawn && missing !== visual.key) {
    return (
      <PaintedWord
        key={visual.key}
        visual={visual}
        scene={scene}
        locale={locale}
        className={className}
        size={size}
        hintStage={hintStage}
        decorative={decorative}
        onMissing={() => setMissing(visual.key)}
      />
    );
  }
  if (isA0SemanticVisualKey(visual.key)) {
    return (
      <Suspense fallback={<ScenePlaceholder size={size} className={className} />}>
        <SemanticWordIllustration
          visual={visual}
          locale={locale}
          className={className}
          size={size}
          hintStage={hintStage}
          decorative={decorative}
        />
      </Suspense>
    );
  }
  return <CategoryWordIllustration visual={visual} locale={locale} className={className} />;
}
