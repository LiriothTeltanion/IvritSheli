// Module: level-up card
// Purpose: Celebrate a new level and show exactly what it unlocked.
// Notes: It never takes the focus or covers the exercise, so a learner in the middle of an answer can finish it. The
//        gifts are the difference between two answers from the server, so nothing is promised that is not already theirs.

import { useAvatarUrl } from '../hooks/useAvatarUrl';
import { useI18n } from '../i18n';
import { learnerProfileCopy } from '../learnerProfileCopy';
import { frameName, profilePhrase, profileScene } from '../profileRewards';
import type { GamificationStatus } from '../types';
import { paintedSource } from '../visuals/paintedWords';
import { AvatarFrame } from './AvatarFrame';
import { Icon } from './Icon';
import { ProfilePhraseBadge } from './ProfilePhraseBadge';
import './level-up.css';

const MAX_GIFTS = 3;

/** Ids of the rewards that are open now and were not before. Scenes come first because only a level brings them. */
export function newRewards(before: GamificationStatus, after: GamificationStatus): string[] {
  const open = (status: GamificationStatus): string[] =>
    [status.rewards?.scenes, status.rewards?.frames, status.rewards?.phrases]
      .flatMap((items) => items ?? []).filter((item) => item.unlocked).map((item) => item.id);
  const known = new Set(open(before));
  return open(after).filter((id) => !known.has(id));
}

interface LevelUpCardProps {
  level: number;
  gifts: string[];
  frameId?: string | undefined;
  photoUrl?: string | null | undefined;
  avatarId?: string | undefined;
  initial: string;
  onSeeRewards: () => void;
  onClose: () => void;
}

export function LevelUpCard({ level, gifts, frameId, photoUrl, avatarId, initial, onSeeRewards, onClose }: LevelUpCardProps): React.JSX.Element {
  const { locale } = useI18n();
  const copy = learnerProfileCopy(locale);
  const avatarUrl = useAvatarUrl(avatarId, photoUrl);
  return (
    <section className="level-up" role="status" aria-live="polite">
      <span className="level-up__rays" aria-hidden="true" />
      <AvatarFrame className="level-up__avatar" frameId={frameId} imageUrl={avatarUrl} initial={initial} level={level} />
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
              return (
                <li key={id}>
                  {scene
                    ? <><img src={paintedSource(scene.picture, 'small')} alt="" width={360} height={270} /><span>{scene.name[locale]}</span></>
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
