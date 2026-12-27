// Module: daily chest
// Purpose: Show the chest that the three goals of the day open, and the way to the big seventh one.
// Notes: The server counts and pays. A missed day takes nothing away: the next chest simply waits.

import { dailyGoalsCopy } from '../dailyGoalsCopy';
import type { Locale } from '../types';
import './rewards.css';

const FOLDER = '/assets/rewards/';

/** The painted chest, closed or open. The seventh is the big one. */
export function ChestPicture({ open, big, className = '' }: { open: boolean; big: boolean; className?: string }): React.JSX.Element {
  const name = big ? 'chest-big' : 'chest';
  return (
    <span className={`chest ${open ? 'is-open' : ''} ${className}`} aria-hidden="true">
      <img className="chest__closed" src={`${FOLDER}${name}-closed.webp`} alt="" width={320} height={320} decoding="async" draggable={false} />
      <img className="chest__open" src={`${FOLDER}${name}-open.webp`} alt="" width={320} height={320} decoding="async" draggable={false} />
    </span>
  );
}

export function DailyChest({ chest, chests, opened, bonus, locale }: { chest: number; chests: number; opened: boolean; bonus: number; locale: Locale }): React.JSX.Element {
  const copy = dailyGoalsCopy(locale);
  const filled = opened ? chest : chest - 1;
  return (
    <div className={`daily-chest ${opened ? 'is-open' : ''}`}>
      <ChestPicture open={opened} big={chest === chests} />
      <div>
        <strong>{opened ? copy.chestOpen(bonus) : copy.chestWaiting(bonus)}</strong>
        <span>{chest === chests ? copy.bigChestToday : copy.bigChestIn(chests - chest)}</span>
        <ol className="daily-chest__gems" aria-label={copy.gems(filled, chests)}>
          {Array.from({ length: chests }, (_, index) => (
            <li key={index} className={index < filled ? 'is-filled' : ''}>
              <img src={`${FOLDER}gem-${index < filled ? index + 1 : 'empty'}.webp`} alt="" width={120} height={120} decoding="async" draggable={false} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
