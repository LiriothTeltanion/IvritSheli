// Module: avatar studio
// Purpose: Let a learner choose a painted portrait or build a face piece by piece, and see it at once in their own frame.
// Notes: A portrait is worn when it is picked. The maker works on a draft, so trying a hat never changes the saved face until
//        "use this avatar". Only the preview moves; the option tiles are still. Anything can be tried on. What a level has
//        not opened yet cannot be worn, and the button says when it will be.

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  avatarLevel, AVATAR_LOOKS, AVATAR_PARTS, composeAvatar, decodeAvatar, encodeAvatar, optionLevel, optionSteps, paintAvatar, PART_COLORS, randomAvatar,
  type AvatarLayer, type AvatarPart, type AvatarRecipe,
} from '../avatarMaker';
import { prizeName } from '../avatarPrizes';
import { avatarStudioCopy, PART_GROUPS, type PartGroup } from '../avatarStudioCopy';
import { useAvatarUrl } from '../hooks/useAvatarUrl';
import { useI18n } from '../i18n';
import { AVATAR_FAMILIES, AVATAR_PRESETS, type AvatarFamily } from '../profileAvatarPresets';
import { AvatarFrame } from './AvatarFrame';
import { ChoiceGroup } from './ChoiceGroup';
import { Icon } from './Icon';
import './learner-profile.css';
import './avatar-studio.css';

interface AvatarStudioProps {
  value?: string | undefined;
  photoUrl?: string | null | undefined;
  frameId?: string | undefined;
  level?: number | undefined;
  /** Levels gained by all the learner's words together. They win the trophies. */
  wordSteps?: number | undefined;
  initial: string;
  onChange: (avatarId: string | undefined) => void;
}

const OPTIONS = Object.fromEntries(AVATAR_PARTS) as Record<AvatarPart, number>;

/** The draft with one option changed. A painted place covers the background, so choosing a background takes it away. */
function withOption(recipe: AvatarRecipe, part: AvatarPart, index: number): AvatarRecipe {
  return { ...recipe, ...(part === 'scene' ? { place: 0 } : {}), [part]: index };
}

/** One still option, painted at the size it is shown. */
function AvatarTile({ recipeId, label, pressed, lockedUntil, onPick }: { recipeId: string; label: string; pressed: boolean; lockedUntil?: string | undefined; onPick: () => void }): React.JSX.Element {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const recipe = decodeAvatar(recipeId);
    if (!canvas.current || !recipe) return undefined;
    let current = true;
    paintAvatar(canvas.current, recipe, () => current).catch(() => undefined);
    return () => { current = false; };
  }, [recipeId]);
  return (
    <button type="button" className={`avatar-tile ${lockedUntil ? 'is-locked' : ''}`} aria-label={lockedUntil ? `${label} · ${lockedUntil}` : label} aria-pressed={pressed} onClick={onPick}>
      <canvas ref={canvas} width={184} height={184} />
      {lockedUntil && <span className="avatar-tile__lock" aria-hidden="true">{lockedUntil}</span>}
    </button>
  );
}

const STAGE_LAYERS: readonly AvatarLayer[] = ['scene', 'aura', 'garland', 'figure', 'trophy', 'sticker'];

/** The draft as a living picture: place, light, garland, person and prizes are separate layers that move apart. */
function AvatarStage({ recipe }: { recipe: AvatarRecipe }): React.JSX.Element {
  const [layers, setLayers] = useState<string[]>([]);
  useEffect(() => {
    let current = true;
    Promise.all(STAGE_LAYERS.map((layer) => composeAvatar(recipe, 480, layer)))
      .then((urls) => { if (current) setLayers(urls); })
      .catch(() => undefined);
    return () => { current = false; };
  }, [recipe]);
  const look = (event: React.PointerEvent<HTMLDivElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--look-x', String((event.clientX - box.left) / box.width - 0.5));
    event.currentTarget.style.setProperty('--look-y', String((event.clientY - box.top) / box.height - 0.5));
  };
  const rest = (event: React.PointerEvent<HTMLDivElement>): void => event.currentTarget.removeAttribute('style');
  return (
    <div className="avatar-stage" aria-hidden="true" onPointerMove={look} onPointerLeave={rest}>
      {layers.map((url, index) => (
        <img key={index === 0 ? 'scene' : `${STAGE_LAYERS[index]}${url}`} className={`avatar-stage__${STAGE_LAYERS[index]!}`} src={url} alt="" draggable={false} />
      ))}
    </div>
  );
}

export function AvatarStudio({ value: saved, photoUrl, frameId, level = 1, wordSteps = 0, initial, onChange }: AvatarStudioProps): React.JSX.Element {
  const { locale } = useI18n();
  const copy = avatarStudioCopy(locale);
  // An avatar saved before the newest parts existed has a shorter code. Both are compared in today's form.
  const worn = decodeAvatar(saved);
  const value = worn ? encodeAvatar(worn) : saved;
  const [tab, setTab] = useState<'portraits' | 'maker'>(worn ? 'maker' : 'portraits');
  const [family, setFamily] = useState<AvatarFamily | 'all'>('all');
  const [group, setGroup] = useState<PartGroup>('looks');
  const [recipe, setRecipe] = useState<AvatarRecipe>(() => worn ?? AVATAR_LOOKS[0]!);
  const [past, setPast] = useState<AvatarRecipe[]>([]);
  const draftId = encodeAvatar(recipe);
  const making = tab === 'maker';
  const needed = avatarLevel(recipe);
  const neededSteps = optionSteps('trophy', recipe.trophy);
  const tooSoon = needed > level || neededSteps > wordSteps;
  const shown = useAvatarUrl(making ? draftId : value, making ? undefined : photoUrl);

  const change = (next: AvatarRecipe): void => {
    setPast((steps) => [...steps.slice(-29), recipe]);
    setRecipe(next);
  };
  const undo = (): void => {
    const last = past.at(-1);
    if (!last) return;
    setRecipe(last);
    setPast((steps) => steps.slice(0, -1));
  };

  const tiles = useMemo(() => PART_GROUPS[group].map((part) => ({
    part,
    options: Array.from({ length: OPTIONS[part] }, (_, index) => ({
      index,
      opens: optionLevel(part, index),
      steps: optionSteps(part, index),
      color: PART_COLORS[part]?.[index],
      recipeId: encodeAvatar(withOption(recipe, part, index)),
    })).sort((a, b) => a.opens - b.opens || a.index - b.index),
  })), [group, recipe]);
  /** "None" is a choice, not a prize, so it is not counted. */
  const prizes = (part: AvatarPart, options: Array<{ index: number; opens: number; steps: number }>): string | undefined => {
    if (!options.some(({ opens, steps }) => opens > 1 || steps > 0)) return undefined;
    const real = options.filter(({ index }) => part === 'scene' || index > 0);
    const open = real.filter(({ opens, steps }) => opens <= level && steps <= wordSteps).length;
    return part === 'trophy' ? copy.trophyPrizes(open, real.length) : copy.prizes(open, real.length);
  };

  return (
    <div className="avatar-studio">
      <div className="avatar-studio__stage">
        {making && <AvatarStage recipe={recipe} />}
        <AvatarFrame key={making ? 'draft' : shown} className={`avatar-studio__face ${making ? 'avatar-studio__face--worn' : ''}`} frameId={frameId} imageUrl={shown} initial={initial} level={level} />
        {making ? (
          <>
            <button type="button" className="primary-button" disabled={draftId === value || tooSoon} onClick={() => onChange(draftId)}>
              <Icon name={tooSoon ? 'trophy' : 'check'} size={18} /> {draftId === value ? copy.wearing : needed > level ? copy.opensAt(needed) : tooSoon ? copy.opensAtSteps(neededSteps) : copy.use}
            </button>
            <div className="avatar-studio__tools">
              <button type="button" className="secondary-button" onClick={() => change(randomAvatar(Math.random, level))}><Icon name="sparkles" size={17} /> {copy.surprise}</button>
              <button type="button" className="secondary-button" disabled={past.length === 0} onClick={undo}>{copy.undo}</button>
            </div>
          </>
        ) : value && (
          <button type="button" className="secondary-button" onClick={() => onChange(undefined)}><Icon name="close" size={17} /> {copy.clear}</button>
        )}
      </div>

      <div className="avatar-studio__bench">
        <ChoiceGroup
          className="avatar-studio__tabs plan-choices"
          value={tab}
          onChange={setTab}
          label={copy.title}
          options={[{ value: 'portraits', label: copy.portraits }, { value: 'maker', label: copy.maker }]}
        />
        {making ? (
          <>
            <ChoiceGroup
              className="avatar-studio__groups plan-choices"
              value={group}
              onChange={setGroup}
              label={copy.parts}
              options={(Object.keys(PART_GROUPS) as PartGroup[]).map((key) => ({ value: key, label: copy.groups[key] }))}
            />
            {group === 'looks' && (
              <div className="avatar-studio__tiles">
                {AVATAR_LOOKS.map((look, index) => {
                  const recipeId = encodeAvatar(look);
                  return (
                    <AvatarTile
                      key={recipeId}
                      recipeId={recipeId}
                      label={`${copy.look} ${index + 1}`}
                      pressed={recipeId === draftId}
                      onPick={() => { if (recipeId !== draftId) change(look); }}
                    />
                  );
                })}
              </div>
            )}
            {tiles.map(({ part, options }) => (
              <fieldset key={part} className={`avatar-studio__part avatar-studio__part--${part}`}>
                <legend>{copy.part[part]}</legend>
                {prizes(part, options) && <p className="avatar-studio__prizes">{prizes(part, options)}</p>}
                <div className={PART_COLORS[part] ? 'avatar-studio__swatches' : 'avatar-studio__tiles'}>
                  {options.map(({ index, color, opens, steps, recipeId }) => {
                    const name = (part === 'trophy' || part === 'garland') && prizeName(part, index, locale);
                    const label = name || `${copy.part[part]} ${index + 1}`;
                    const pressed = recipe[part] === index;
                    const pick = (): void => { if (!pressed) change(withOption(recipe, part, index)); };
                    return color
                      ? <button key={index} type="button" className="avatar-swatch" aria-label={label} aria-pressed={pressed} style={{ background: color }} onClick={pick} />
                      : <AvatarTile key={index} recipeId={recipeId} label={label} pressed={pressed} lockedUntil={opens > level ? copy.atLevel(opens) : steps > wordSteps ? copy.atSteps(steps) : undefined} onPick={pick} />;
                  })}
                </div>
              </fieldset>
            ))}
          </>
        ) : (
          <>
            <ChoiceGroup
              className="avatar-studio__groups plan-choices"
              value={family}
              onChange={setFamily}
              label={copy.families.label}
              options={(['all', ...AVATAR_FAMILIES] as const).map((key) => ({ value: key, label: copy.families[key] }))}
            />
            <div className="avatar-studio__gallery">
              {AVATAR_PRESETS.map((preset, index) => (family === 'all' || preset.family === family) && (
                <button
                  key={preset.id}
                  type="button"
                  className="avatar-tile avatar-tile--portrait"
                  aria-label={`${copy.portrait} ${index + 1}`}
                  aria-pressed={value === preset.id}
                  onClick={() => onChange(value === preset.id ? undefined : preset.id)}
                >
                  <img src={preset.imageUrl} alt="" width={320} height={320} loading="lazy" decoding="async" draggable={false} />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
