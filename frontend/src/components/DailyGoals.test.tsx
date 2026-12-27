import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { STUDY_IDEAS } from '../dailyGoalsCopy';
import { I18nProvider } from '../i18n';
import type { GamificationStatus } from '../types';
import { paintedScene } from '../visuals/paintedWords';
import { pictureKey } from '../visuals/wordPictures';
import { DailyGoals } from './DailyGoals';

type Goals = GamificationStatus['daily_tasks'];
const show = (goals: Goals) => {
  const calls = { onPractise: vi.fn(), onSpeak: vi.fn(), onOpenWord: vi.fn() };
  render(<I18nProvider><DailyGoals goals={goals} {...calls} /></I18nProvider>);
  return calls;
};

describe('DailyGoals', () => {
  it('shows real progress and sends each open goal to its own room', async () => {
    const user = userEvent.setup();
    const calls = show({ bonus: 25, tasks: [
      { key: 'answers', target: 10, done: 10 }, { key: 'words', target: 5, done: 2 }, { key: 'speaking', target: 2, done: 0 },
    ] });
    const [answers, words, speaking] = screen.getAllByRole('listitem') as [HTMLElement, HTMLElement, HTMLElement];
    expect(within(answers).getByText('Done')).toBeInTheDocument();
    expect(within(answers).queryByRole('button')).not.toBeInTheDocument();
    expect(within(words).getByRole('progressbar')).toHaveAttribute('value', '2');
    await user.click(within(words).getByRole('button', { name: 'Practise' }));
    await user.click(within(speaking).getByRole('button', { name: 'Speak' }));
    expect(calls.onPractise).toHaveBeenCalledOnce();
    expect(calls.onSpeak).toHaveBeenCalledOnce();
    expect(screen.getByText('+25 XP when all three are done')).toBeInTheDocument();
  });

  it('still offers an idea when the server has no goals, and changes it on request', async () => {
    const user = userEvent.setup();
    const calls = show(undefined);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    const first = screen.getByText((_, element) => element?.tagName === 'P').textContent;
    await user.click(screen.getByRole('button', { name: 'Another idea' }));
    expect(screen.getByText((_, element) => element?.tagName === 'P').textContent).not.toBe(first);
    await user.click(screen.getByRole('button', { name: /See the word/ }));
    expect(calls.onOpenWord).toHaveBeenCalledOnce();
  });

  it('pairs every idea with a painted scene and a word the dictionary knows', () => {
    for (const idea of STUDY_IDEAS) {
      expect(paintedScene(idea.picture), idea.picture).toBeDefined();
      expect(pictureKey(idea.word), idea.word).toBe(idea.picture);
    }
  });
});
