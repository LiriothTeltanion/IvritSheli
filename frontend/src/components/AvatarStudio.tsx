// Module: avatar studio
// Purpose: Let a learner choose a painted portrait or build a face piece by piece, and see it at once in their own frame.
// Notes: A portrait is worn when it is picked. The maker works on a draft, so trying a hat never changes the saved face until
//        "use this avatar". Only the preview moves; the option tiles are still.

import { useMemo, useState } from 'react';
import {
  AVATAR_PARTS, decodeAvatar, drawAvatar, encodeAvatar, madeAvatarUrl, PART_COLORS, randomAvatar,
  type AvatarPart, type AvatarRecipe,
} from '../avatarMaker';
import { avatarStudioCopy, PART_GROUPS, type PartGroup } from '../avatarStudioCopy';
import { useI18n } from '../i18n';
import { AVATAR_FAMILIES, AVATAR_PRESETS, avatarSource, type AvatarFamily } from '../profileAvatarPresets';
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
  initial: string;
  onChange: (avatarId: string | undefined) => void;
}

const FIRST_FACE: AvatarRecipe = {
  skin: 2, face: 0, hair: 4, hairColor: 1, eyes: 0, eyeColor: 0, brows: 0, mouth: 1, beard: 0, glasses: 0, hat: 0, extras: 0,
  clothes: 1, clothesColor: 0, scene: 4, sceneColor: 1,
};
const OPTIONS = Object.fromEntries(AVATAR_PARTS) as Record<AvatarPart, number>;

function stillImage(recipe: AvatarRecipe): string {
  return `data:image/svg+xml,${encodeURIComponent(drawAvatar(recipe, true))}`;
}

export function AvatarStudio({ value, photoUrl, frameId, level, initial, onChange }: AvatarStudioProps): React.JSX.Element {
  const { locale } = useI18n();
  const copy = avatarStudioCopy(locale);
  const [tab, setTab] = useState<'portraits' | 'maker'>(value?.startsWith('make-') ? 'maker' : 'portraits');
  const [family, setFamily] = useState<AvatarFamily | 'all'>('all');
  const [group, setGroup] = useState<PartGroup>('hair');
  const [recipe, setRecipe] = useState<AvatarRecipe>(() => decodeAvatar(value) ?? FIRST_FACE);
  const [past, setPast] = useState<AvatarRecipe[]>([]);
  const draftId = encodeAvatar(recipe);
  const making = tab === 'maker';
  const shown = making ? madeAvatarUrl(draftId) : avatarSource(value) ?? photoUrl;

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
      color: PART_COLORS[part]?.[index],
      image: PART_COLORS[part] ? undefined : stillImage({ ...recipe, [part]: index }),
    })),
  })), [group, recipe]);

  return (
    <div className="avatar-studio">
      <div className="avatar-studio__stage">
        <AvatarFrame key={shown} className="avatar-studio__face" frameId={frameId} imageUrl={shown} initial={initial} level={level} />
        {making ? (
          <>
            <button type="button" className="primary-button" disabled={draftId === value} onClick={() => onChange(draftId)}>
              <Icon name="check" size={18} /> {draftId === value ? copy.wearing : copy.use}
            </button>
            <div className="avatar-studio__tools">
              <button type="button" className="secondary-button" onClick={() => change(randomAvatar())}><Icon name="sparkles" size={17} /> {copy.surprise}</button>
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
            {tiles.map(({ part, options }) => (
              <fieldset key={part} className="avatar-studio__part">
                <legend>{copy.part[part]}</legend>
                <div className={PART_COLORS[part] ? 'avatar-studio__swatches' : 'avatar-studio__tiles'}>
                  {options.map(({ index, color, image }) => (
                    <button
                      key={index}
                      type="button"
                      className={color ? 'avatar-swatch' : 'avatar-tile'}
                      aria-label={`${copy.part[part]} ${index + 1}`}
                      aria-pressed={recipe[part] === index}
                      style={color ? { background: color } : undefined}
                      onClick={() => { if (recipe[part] !== index) change({ ...recipe, [part]: index }); }}
                    >
                      {image && <img src={image} alt="" width={84} height={84} draggable={false} />}
                    </button>
                  ))}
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
