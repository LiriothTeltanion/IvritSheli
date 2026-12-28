// Module: level-up card
// Purpose: Celebrate a new level, a trophy or the chest of the day, and show exactly what it unlocked.
// Notes: It never takes the focus. During an exercise it is a slim note at the top that leaves by itself, so a learner in
//        the middle of an answer can finish it. The
//        gifts are the difference between two answers from the server, so nothing is promised that is not already theirs.

import { useEffect, useRef, useState } from 'react';
import { AVATAR_LOOKS, decodeAvatar, encodeAvatar, extraReward, type AvatarPart, type AvatarRecipe } from '../avatarMaker';
import { prizeName, trophyPicture } from '../avatarPrizes';
import { avatarStudioCopy } from '../avatarStudioCopy';
import { useAvatarUrl } from '../hooks/useAvatarUrl';
import { useI18n } from '../i18n';
import { learnerProfileCopy } from '../learnerProfileCopy';
import { frameName, profilePhrase, profileScene } from '../profileRewards';
import { levelMedal, nameStyle, party, profileEmblem, styleName } from '../profileStyles';
import type { GamificationStatus, RewardShelf } from '../types';
import { paintedSource } from '../visuals/paintedWords';
import { AvatarFrame } from './AvatarFrame';
import { Celebration, CelebrationTile } from './Celebration';
import { ChestPicture } from './DailyChest';
import { Icon } from './Icon';
import { ProfileEmblem, StyledName } from './ProfileEmblem';
import { ProfilePhraseBadge } from './ProfilePhraseBadge';
import './level-up.css';

const MAX_GIFTS = 3;
/** How long the slim note stays. It waits while the pointer or the focus is on it. */
const NOTE_MS = 7000;

/** What to show first when a level opens more than fits on the card: the rarest and the most visible. */
const SHOWN_FIRST: ReadonlyArray<RewardShelf | 'frames' | 'phrases'> = [
  'trophies', 'garlands', 'scenes', 'hats', 'glasses', 'earrings', 'emblems', 'parties', 'medals', 'names', 'stickers', 'auras', 'places', 'backdrops', 'frames', 'phrases',
];

/** Ids of the rewards that are open now and were not before. */
export function newRewards(before: GamificationStatus, after: GamificationStatus): string[] {
  const open = (status: GamificationStatus): string[] =>
    SHOWN_FIRST.flatMap((shelf) => status.rewards?.[shelf] ?? []).filter((item) => item.unlocked).map((item) => item.id);
  const known = new Set(open(before));
  return open(after).filter((id) => !known.has(id));
}

/** An avatar extra, shown on the learner's own made face, or on the first character when they wear something else. */
function ExtraGift({ part, option, avatarId }: { part: AvatarPart; option: number; avatarId?: string | undefined }): React.JSX.Element {
  const { locale } = useI18n();
  const base: AvatarRecipe = decodeAvatar(avatarId) ?? AVATAR_LOOKS[0]!;
  const picture = useAvatarUrl(encodeAvatar({ ...base, ...(part === 'scene' ? { place: 0 } : {}), [part]: option }));
  if (part === 'trophy') return <><img className="level-up__extra" src={trophyPicture(option)} alt="" width={160} height={160} /><span>{prizeName('trophy', option, locale)}</span></>;
  return <>{picture && <img className="level-up__extra" src={picture} alt="" width={160} height={160} />}<span>{part === 'garland' ? prizeName('garland', option, locale) : avatarStudioCopy(locale).part[part]}</span></>;
}

/** An emblem, name colour, medal or celebration, drawn the way it will look on the profile. */
function StyleGift({ id, level, initial }: { id: string; level: number; initial: string }): React.JSX.Element {
  const { locale } = useI18n();
  const name = styleName(id, locale);
  if (profileEmblem(id)) return <ProfileEmblem emblemId={id} locale={locale} meaning />;
  if (nameStyle(id)) return <b className="style-tile__name"><StyledName styleId={id}>{name}</StyledName></b>;
  if (levelMedal(id)) return <><AvatarFrame initial={initial} level={level} medalId={id} /><span>{name}</span></>;
  return <><CelebrationTile partyId={id} /><span>{name}</span></>;
}

interface LevelUpCardProps {
  level: number;
  gifts: string[];
  frameId?: string | undefined;
  photoUrl?: string | null | undefined;
  avatarId?: string | undefined;
  medalId?: string | undefined;
  /** What plays over the page. Without a choice, confetti does. */
  celebrationId?: string | undefined;
  initial: string;
  /** What happened. A new level, unless told otherwise. */
  occasion?: 'level' | 'trophy' | 'chest';
  /** XP inside the chest, and whether it was the big one. */
  bonus?: number;
  bigChest?: boolean;
  /** An exercise is on screen: show a slim note that closes by itself instead of the whole card. */
  compact?: boolean;
  onSeeRewards: () => void;
  onClose: () => void;
}

export function LevelUpCard({ level, gifts, frameId, photoUrl, avatarId, medalId, celebrationId, initial, occasion = 'level', bonus = 0, bigChest = false, compact = false, onSeeRewards, onClose }: LevelUpCardProps): React.JSX.Element {
  const { locale } = useI18n();
  const copy = learnerProfileCopy(locale);
  const avatarUrl = useAvatarUrl(avatarId, photoUrl);
  const [held, setHeld] = useState(false);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!compact || held) return undefined;
    const timer = window.setTimeout(() => close.current(), NOTE_MS);
    return () => window.clearTimeout(timer);
  }, [compact, held, level, occasion]);
  return (
    <section
      className={`level-up ${compact ? 'is-compact' : ''}`}
      role="status"
      aria-live="polite"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <Celebration partyId={celebrationId} />
      <span className="level-up__rays" aria-hidden="true" />
      {occasion === 'chest'
        ? <ChestPicture className="level-up__chest" open big={bigChest} />
        : <AvatarFrame className="level-up__avatar" frameId={frameId} imageUrl={avatarUrl} initial={initial} level={level} medalId={medalId} />}
      <div className="level-up__words">
        <h2>{occasion === 'chest' ? copy.chestWon : occasion === 'trophy' ? copy.trophyWon : copy.levelUp(level)}</h2>
        <p>{occasion === 'chest' ? copy.chestWonNote(bonus) : occasion === 'trophy' ? copy.trophyWonNote : copy.levelUpNote}</p>
      </div>
      {gifts.length > 0 && !compact && (
        <div className="level-up__gifts">
          <h3>{copy.levelUpGifts}</h3>
          <ul>
            {gifts.slice(0, MAX_GIFTS).map((id) => {
              const scene = profileScene(id);
              const extra = extraReward(id);
              return (
                <li key={id}>
                  {(profileEmblem(id) ?? nameStyle(id) ?? levelMedal(id) ?? party(id))
                    ? <StyleGift id={id} level={level} initial={initial} />
                    : scene
                    ? <><img src={paintedSource(scene.picture, 'small')} alt="" width={360} height={270} /><span>{scene.name[locale]}</span></>
                    : extra
                      ? <ExtraGift {...extra} avatarId={avatarId} />
                      : profilePhrase(id)
                      ? <ProfilePhraseBadge phraseId={id} locale={locale} />
                      : <><AvatarFrame frameId={id} imageUrl={avatarUrl} initial={initial} /><span>{frameName(id, locale)}</span></>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div className="level-up__actions">
        <button type="button" className="primary-button" onClick={onSeeRewards}><Icon name="trophy" size={17} /> {copy.seeRewards}</button>
        <button type="button" className="secondary-button" onClick={onClose}>{copy.keepGoing}</button>
      </div>
    </section>
  );
}
