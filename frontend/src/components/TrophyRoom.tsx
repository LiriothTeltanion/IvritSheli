// Module: trophy room
// Purpose: Show every trophy, the word steps behind each one, and how close the next is.
// Notes: A step is one level gained by any word, so practising an old word counts as much as starting a new one. The server
//        counts the steps and decides what is won.

import { prizeName, trophyPicture } from '../avatarPrizes';
import { learnerProfileCopy } from '../learnerProfileCopy';
import type { Locale, Reward } from '../types';
import { Icon } from './Icon';
import './rewards.css';

export function TrophyRoom({ trophies, steps, locale, onUse }: { trophies: Reward[]; steps: number; locale: Locale; onUse: () => void }): React.JSX.Element {
  const copy = learnerProfileCopy(locale);
  const won = trophies.filter((trophy) => trophy.unlocked).length;
  const next = trophies.find((trophy) => !trophy.unlocked);
  const from = trophies[won - 1]?.required_steps ?? 0;
  const to = next?.required_steps ?? from;
  return (
    <section className="card trophy-room" aria-labelledby="trophy-room-title">
      <header className="section-heading">
        <div><span className="eyebrow"><Icon name="trophy" size={16} /> {copy.trophiesEyebrow}</span><h2 id="trophy-room-title">{copy.trophiesTitle}</h2></div>
        <span className="count-chip">{copy.unlockedOf(won, trophies.length)}</span>
      </header>
      <p>{copy.trophiesNote}</p>
      <div className="trophy-room__next">
        <strong>{copy.stepsSoFar(steps)}</strong>
        <span>{next ? copy.nextTrophy(to - steps, prizeName('trophy', won + 1, locale)) : copy.allTrophies}</span>
        <progress max={Math.max(1, to - from)} value={next ? steps - from : 1} aria-label={copy.trophiesTitle} />
      </div>
      <ul className="trophy-room__shelf">
        {trophies.map((trophy, index) => (
          <li key={trophy.id} className={`trophy ${trophy.unlocked ? 'is-won' : ''} ${index === won ? 'is-next' : ''}`}>
            <img src={trophyPicture(index + 1)} alt="" width={220} height={220} loading="lazy" decoding="async" draggable={false} />
            <strong>{prizeName('trophy', index + 1, locale)}</strong>
            <small>{trophy.unlocked ? <><Icon name="check" size={14} /> {copy.won}</> : copy.steps(trophy.required_steps ?? 0)}</small>
          </li>
        ))}
      </ul>
      {won > 0 && <button type="button" className="secondary-button" onClick={onUse}><Icon name="sparkles" size={17} /> {copy.useTrophy}</button>}
    </section>
  );
}
