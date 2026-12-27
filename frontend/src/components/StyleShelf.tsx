// Module: profile style shelf
// Purpose: Let a learner choose one emblem, name colour, level medal or celebration, and see what each level will bring.
// Notes: A celebration can be watched before it is earned. Wearing any of them still waits for its level.

import { useState } from 'react';
import { learnerProfileCopy } from '../learnerProfileCopy';
import { DEFAULT_PARTY, profileEmblem, styleName, type StyleKind } from '../profileStyles';
import type { Locale, Reward } from '../types';
import { AvatarFrame } from './AvatarFrame';
import { Celebration, CelebrationTile } from './Celebration';
import { ProfileEmblem, StyledName } from './ProfileEmblem';
import './profile-styles.css';

interface StyleShelfProps {
  kind: StyleKind;
  items: Reward[];
  value: string | undefined;
  onWear: (id: string) => void;
  locale: Locale;
  learnerName: string;
  avatarUrl?: string | null | undefined;
  frameId?: string | undefined;
  level: number;
}

export function StyleShelf({ kind, items, value, onWear, locale, learnerName, avatarUrl, frameId, level }: StyleShelfProps): React.JSX.Element {
  const copy = learnerProfileCopy(locale);
  const [playing, setPlaying] = useState<{ id: string; turn: number } | null>(null);
  const worn = value || (kind === 'party' ? DEFAULT_PARTY : '');
  const initial = learnerName.slice(0, 1).toUpperCase();

  const picture = (id: string): React.JSX.Element => {
    if (kind === 'emblem') return <ProfileEmblem emblemId={id} locale={locale} />;
    if (kind === 'name') return <b className="style-tile__name"><StyledName styleId={id}>{learnerName}</StyledName></b>;
    if (kind === 'medal') return <AvatarFrame frameId={frameId} imageUrl={avatarUrl} initial={initial} level={level} medalId={id || undefined} />;
    return <CelebrationTile partyId={id} />;
  };
  const choose = (item: Reward): void => {
    if (kind === 'party') setPlaying((current) => ({ id: item.id, turn: (current?.turn ?? 0) + 1 }));
    if (item.unlocked) onWear(item.id);
  };

  return (
    <>
      {kind === 'party' && <p>{copy.partyHint}</p>}
      <ul className={`style-shelf style-shelf--${kind}`}>
        {kind !== 'party' && (
          <li>
            <button type="button" className={`reward-tile ${worn ? '' : 'is-worn'}`} aria-pressed={!worn} onClick={() => onWear('')}>
              {kind !== 'emblem' && picture('')}
              <strong>{copy.none}</strong>
            </button>
          </li>
        )}
        {items.map((item) => {
          const emblem = profileEmblem(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`reward-tile ${item.unlocked ? '' : 'is-locked'} ${worn === item.id ? 'is-worn' : ''}`}
                aria-pressed={worn === item.id}
                {...(kind === 'party' ? {} : { 'aria-disabled': !item.unlocked })}
                onClick={() => choose(item)}
              >
                {picture(item.id)}
                <strong>{styleName(item.id, locale)}</strong>
                {emblem && <span className="style-tile__meaning">{locale !== 'he' && <><i>{emblem.romanization}</i> · </>}{emblem.meaning[locale]}</span>}
                <small>{item.unlocked ? worn === item.id ? copy.wearing : copy.wear : copy.atLevel(item.level ?? 1)}</small>
              </button>
            </li>
          );
        })}
      </ul>
      {playing && <Celebration key={playing.turn} partyId={playing.id} onDone={() => setPlaying(null)} />}
    </>
  );
}
