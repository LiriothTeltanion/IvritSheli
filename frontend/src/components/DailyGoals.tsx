// Module: daily goals
// Purpose: Show the three goals of the day with their real progress, and one idea for using Hebrew away from the screen.
// Notes: The server counts and pays; this only shows it. The idea changes each day and with "another idea".

import { useState } from 'react';
import { dailyGoalsCopy, STUDY_IDEAS } from '../dailyGoalsCopy';
import { useI18n } from '../i18n';
import type { DailyTask, GamificationStatus } from '../types';
import { DailyChest } from './DailyChest';
import { DictionaryVisualCue } from './DictionaryVisualCue';
import { Icon } from './Icon';
import './daily-goals.css';

const PICTURES: Record<DailyTask['key'], string> = {
  answers: 'communication.answer', words: 'actions.read', speaking: 'actions.speak', production: 'actions.write',
};
const NO_ALT = { en: '', es: '', he: '' };

export function DailyGoals({ goals, onPractise, onSpeak, onOpenWord }: {
  goals: GamificationStatus['daily_tasks'];
  onPractise: () => void;
  onSpeak: () => void;
  onOpenWord: (word: string) => void;
}): React.JSX.Element {
  const { locale } = useI18n();
  const copy = dailyGoalsCopy(locale);
  const [step, setStep] = useState(() => Math.floor(Date.now() / 86_400_000));
  const idea = STUDY_IDEAS[step % STUDY_IDEAS.length]!;
  const complete = goals?.tasks.every((task) => task.done >= task.target) ?? false;

  return (
    <section className="daily-goals card" aria-label={goals ? copy.title : copy.ideaEyebrow}>
      {goals && (
        <div className="daily-goals__list">
          <header className="section-heading">
            <div><span className="eyebrow"><Icon name="target" size={16} /> {copy.eyebrow}</span><h2>{copy.title}</h2></div>
            {!goals.chest && <span className={`daily-goals__bonus ${complete ? 'is-earned' : ''}`}><Icon name="trophy" size={16} /> {complete ? copy.earned(goals.bonus) : copy.bonus(goals.bonus)}</span>}
          </header>
          <ul>
            {goals.tasks.map((task) => {
              const done = task.done >= task.target;
              return (
                <li key={task.key} className={done ? 'is-done' : ''}>
                  <DictionaryVisualCue visual={{ key: PICTURES[task.key], emoji: '', alt: NO_ALT }} locale={locale} className="daily-goals__art" size="thumbnail" decorative />
                  <div>
                    <strong>{copy.tasks[task.key](task.target)}</strong>
                    <progress max={task.target} value={task.done} aria-label={copy.tasks[task.key](task.target)} />
                    <small>{done ? copy.done : copy.progress(task.done, task.target)}</small>
                  </div>
                  {done
                    ? <span className="daily-goals__check" aria-hidden="true"><Icon name="check" size={20} /></span>
                    : <button type="button" className="secondary-button" onClick={task.key === 'speaking' ? onSpeak : onPractise}>{task.key === 'speaking' ? copy.speak : copy.start}</button>}
                </li>
              );
            })}
          </ul>
          {goals.chest && goals.chests && <DailyChest chest={goals.chest} chests={goals.chests} opened={goals.opened ?? false} bonus={goals.bonus} locale={locale} />}
        </div>
      )}
      <article className="daily-idea">
        <DictionaryVisualCue key={idea.picture} visual={{ key: idea.picture, emoji: '', alt: NO_ALT }} locale={locale} className="daily-idea__art" size="card" decorative />
        <div className="daily-idea__glass">
          <span className="eyebrow"><Icon name="sparkles" size={16} /> {copy.ideaEyebrow}</span>
          <p aria-live="polite">{idea.text[locale]}</p>
          <div>
            <button type="button" className="secondary-button" onClick={() => onOpenWord(idea.word)}><Icon name="search" size={16} /> <span lang="he" dir="rtl">{idea.word}</span><span className="sr-only">{copy.openWord}</span></button>
            <button type="button" className="text-button" onClick={() => setStep((current) => current + 1)}>{copy.another}</button>
          </div>
        </div>
      </article>
    </section>
  );
}
