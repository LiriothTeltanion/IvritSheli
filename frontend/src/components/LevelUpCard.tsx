// Module: level-up card
// Purpose: Celebrate a new level and show exactly what it unlocked.
// Notes: It never takes the focus or covers the exercise, so a learner in the middle of an answer can finish it. The
//        gifts are the difference between two answers from the server, so nothing is promised that is not already theirs.

import { AVATAR_LOOKS, decodeAvatar, encodeAvatar, extraReward, type AvatarPart, type AvatarRecipe } from '../avatarMaker';
import { avatarStudioCopy } from '../avatarStudioCopy';
import { useAvatarUrl } from '../hooks/useAvatarUrl';
import { useI18n } from '../i18n';
import { learnerProfileCopy } from '../learnerProfileCopy';
import { frameName, profilePhrase, profileScene } from '../profileRewards';
import { levelMedal, nameStyle, party, profileEmblem, styleName } from '../profileStyles';
import type { GamificationStatus } from '../types';
import { paintedSource } from '../visuals/paintedWords';
import { AvatarFrame } from './AvatarFrame';
import { Celebration, CelebrationTile } from './Celebration';
import { Icon } from './Icon';
import { ProfileEmblem, StyledName } from './ProfileEmblem';
import { ProfilePhraseBadge } from './ProfilePhraseBadge';
import './level-up.css';

const MAX_GIFTS = 3;

/** Ids of the rewards that are open now and were not before. What only a level brings comes first. */
export function newRewards(before: GamificationStatus, after: GamificationStatus): string[] {
  const open = (status: GamificationStatus): string[] =>
    [status.rewards?.scenes, status.rewards?.emblems, status.rewards?.parties, status.rewards?.medals, status.rewards?.names, status.rewards?.stickers, status.rewards?.auras, status.rewards?.backdrops, status.rewards?.frames, status.rewards?.phrases]
      .flatMap((items) => items ?? []).filter((item) => item.unlocked).map((item) => item.id);
  const known = new Set(open(before));
  return open(after).filter((id) => !known.has(id));
}

/** An avatar extra, shown on the learner's own made face, or on the first character when they wear something else. */
function ExtraGift({ part, option, avatarId }: { part: AvatarPart; option: number; avatarId?: string | undefined }): React.JSX.Element {
  const { locale } = useI18n();
  const base: AvatarRecipe = decodeAvatar(avatarId) ?? AVATAR_LOOKS[0]!;
  const picture = useAvatarUrl(encodeAvatar({ ...base, [part]: option }));
  return <>{picture && <img className="level-up__extra" src={picture} alt="" width={160} height={160} />}<span>{avatarStudioCopy(locale).part[part]}</span></>;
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
  onSeeRewards: () => void;
  onClose: () => void;
}

export function LevelUpCard({ level, gifts, frameId, photoUrl, avatarId, medalId, celebrationId, initial, onSeeRewards, onClose }: LevelUpCardProps): React.JSX.Element {
  const { locale } = useI18n();
  const copy = learnerProfileCopy(locale);
  const avatarUrl = useAvatarUrl(avatarId, photoUrl);
  return (
    <section className="level-up" role="status" aria-live="polite">
      <Celebration partyId={celebrationId} />
      <span className="level-up__rays" aria-hidden="true" />
      <AvatarFrame className="level-up__avatar" frameId={frameId} imageUrl={avatarUrl} initial={initial} level={level} medalId={medalId} />
      <div className="level-up__words">
        <h2>{copy.levelUp(level)}</h2>
        <p>{copy.levelUpNote}</p>
      </div>
      {gifts.length > 0 && (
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
