// Purpose: A new level shows only what it truly unlocked, and never takes the learner out of the exercise.

import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n';
import { profileScene, SCENE_TOTAL } from '../profileRewards';
import type { GamificationStatus } from '../types';
import { PAINTED_WORD_KEYS } from '../visuals/paintedWords';
import { LevelUpCard, newRewards } from './LevelUpCard';

const status = (level: number, frames: number, scenes: number): GamificationStatus => ({
  xp: { level, total: level * 100, current_threshold: 0, next_threshold: 100, xp_in_level: 0, percent: 0 },
  streak_days: 1, achievements: [], recent_ledger: [],
  rewards: {
    frames: ['frame-01', 'frame-02', 'frame-03'].map((id, index) => ({ id, required_xp: 0, unlocked: index < frames })),
    phrases: [],
    scenes: ['scene-02', 'scene-03'].map((id, index) => ({ id, required_xp: 0, unlocked: index < scenes })),
  },
});

describe('LevelUpCard', () => {
  it('lists only the rewards that this level opened', () => {
    expect(newRewards(status(4, 1, 1), status(5, 2, 2))).toEqual(['scene-03', 'frame-02']);
    expect(newRewards(status(4, 2, 1), status(5, 2, 1))).toEqual([]);
  });

  it('names an avatar extra by what it is', () => {
    render(<I18nProvider><LevelUpCard level={9} gifts={['aura-02', 'sticker-04']} initial="D" onSeeRewards={vi.fn()} onClose={vi.fn()} /></I18nProvider>);
    expect(screen.getByText('Light')).toBeInTheDocument();
    expect(screen.getByText('Sticker')).toBeInTheDocument();
  });

  it('shows the styles a level opened', () => {
    render(<I18nProvider><LevelUpCard level={9} gifts={['emblem-03', 'medal-05', 'name-04']} initial="D" onSeeRewards={vi.fn()} onClose={vi.fn()} /></I18nProvider>);
    expect(screen.getByText('קפה')).toBeInTheDocument();
    expect(screen.getByText('Star · bronze')).toBeInTheDocument();
    expect(screen.getByText('Mint')).toBeInTheDocument();
  });

  it('announces the level, shows the gift and leaves the focus where it was', () => {
    const onSeeRewards = vi.fn();
    const answer = document.body.appendChild(document.createElement('input'));
    answer.focus();
    render(<I18nProvider><LevelUpCard level={5} gifts={['scene-03']} initial="D" onSeeRewards={onSeeRewards} onClose={vi.fn()} /></I18nProvider>);
    expect(screen.getByRole('status')).toHaveTextContent('Level 5!');
    expect(screen.getByText('Morning sun')).toBeInTheDocument();
    expect(document.activeElement).toBe(answer);
    fireEvent.click(screen.getByRole('button', { name: /rewards/i }));
    expect(onSeeRewards).toHaveBeenCalledOnce();
    answer.remove();
  });
});

describe('profile scenes', () => {
  it('has twenty-two painted scenes, each named once in every language', () => {
    const scenes = Array.from({ length: SCENE_TOTAL }, (_, index) => profileScene(`scene-${String(index + 1).padStart(2, '0')}`)!);
    expect(SCENE_TOTAL).toBe(22);
    expect(new Set(scenes.map((scene) => scene.picture)).size).toBe(22);
    for (const scene of scenes) expect(PAINTED_WORD_KEYS).toContain(scene.picture);
    for (const locale of ['en', 'es', 'he'] as const) expect(new Set(scenes.map((scene) => scene.name[locale])).size).toBe(22);
    expect(profileScene('scene-23')).toBeUndefined();
  });
});

describe('LevelUpCard during an exercise', () => {
  it('is a slim note that closes by itself, and waits while it is being used', () => {
    vi.useFakeTimers();
    try {
      const onClose = vi.fn();
      render(<I18nProvider><LevelUpCard compact level={2} gifts={['scene-03']} initial="D" onSeeRewards={vi.fn()} onClose={onClose} /></I18nProvider>);
      expect(screen.queryByText('Morning sun')).not.toBeInTheDocument();
      fireEvent.pointerEnter(screen.getByRole('status'));
      act(() => { vi.advanceTimersByTime(20_000); });
      expect(onClose).not.toHaveBeenCalled();
      fireEvent.pointerLeave(screen.getByRole('status'));
      act(() => { vi.advanceTimersByTime(7_000); });
      expect(onClose).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });
});
