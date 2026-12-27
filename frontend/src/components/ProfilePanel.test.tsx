// Purpose: Keep the profile page honest: earned rewards can be worn, locked ones cannot, and the demo saves nothing.

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api';
import { I18nProvider } from '../i18n';
import { FRAME_FAMILIES, FRAME_MATERIALS, frameName, PHRASE_TOTAL, profilePhrase } from '../profileRewards';
import type { GamificationStatus, Locale, Profile, ProgressData, WordProgress } from '../types';
import { ProfilePanel } from './ProfilePanel';

const shelf = (kind: string, amount: number, open: number) => Array.from({ length: amount }, (_, index) => ({
  id: `${kind}-${String(index + 1).padStart(2, '0')}`, required_xp: index * 10, unlocked: index < open,
}));
const GAMIFICATION: GamificationStatus = {
  xp: { total: 25, level: 1, current_threshold: 0, next_threshold: 100, xp_in_level: 25, percent: 25 },
  streak_days: 3, achievements: [], recent_ledger: [],
  rewards: { frames: shelf('frame', 90, 3), phrases: shelf('phrase', 40, 2), scenes: shelf('scene', 22, 2),
    emblems: shelf('emblem', 30, 1), names: shelf('name', 24, 2), medals: shelf('medal', 24, 2), parties: shelf('party', 22, 2) },
};
const PROGRESS: ProgressData = { modalities: [], mistakes: [], activity: [], mastery: [], streak_days: 3 };
const PROFILE = {
  id: 1, display_name: 'Dana', interface_language: 'en', hebrew_level: 'A1', cefr_band: 'A1', daily_minutes: 12,
  avatar_frame_id: 'frame-01', profile_phrase_id: '', learner_mode: 'explorer',
} as unknown as Profile;
const WORDS: WordProgress = {
  total: 240, started: 1, mastered: 0, due: 0,
  categories: [{
    category: 'food', total: 12, started: 1, mastered: 0, due: 0,
    words: [{ entry_id: 9, hebrew: 'מים', translation_en: 'water', translation_es: 'agua', visual: null, status: 'active', due: false, xp: 20, level: 2 }],
  }],
} as unknown as WordProgress;

function open(readOnly = false) {
  vi.spyOn(api, 'wordProgress').mockResolvedValue(WORDS);
  const update = vi.spyOn(api, 'updateProfile').mockImplementation(async (change) => ({ ...PROFILE, ...change }) as Profile);
  const onOpenWord = vi.fn();
  render(
    <I18nProvider>
      <ProfilePanel profile={PROFILE} learnerName="Dana" gamification={GAMIFICATION} progress={PROGRESS} readOnly={readOnly}
        onProfileChange={vi.fn()} onOpenWord={onOpenWord} onPractise={vi.fn()} onOpenSettings={vi.fn()} />
    </I18nProvider>,
  );
  return { update, onOpenWord };
}

const tile = (id: string) => screen.getByText(frameName(id, 'en')).closest('button')!;

describe('ProfilePanel', () => {
  afterEach(() => vi.restoreAllMocks());

  it('saves an earned frame and refuses a locked one', async () => {
    const { update } = open();
    fireEvent.click(tile('frame-90'));
    expect(update).not.toHaveBeenCalled();
    fireEvent.click(tile('frame-02'));
    expect(update).toHaveBeenCalledWith({ avatar_frame_id: 'frame-02' });
    await screen.findByText(/saved/i);
  });

  it('lets a demo visitor try a frame without saving it', () => {
    const { update } = open(true);
    fireEvent.click(tile('frame-02'));
    expect(tile('frame-02')).toHaveAttribute('aria-pressed', 'true');
    expect(update).not.toHaveBeenCalled();
  });

  it('changes the painting behind the profile, and only to one already reached', () => {
    const { update } = open();
    fireEvent.click(screen.getByText('Profile scenes').closest('button')!);
    fireEvent.click(screen.getByText('Morning sun').closest('button')!);
    expect(update).not.toHaveBeenCalled();
    expect(screen.getByText('Unlocks at level 5')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Mediterranean waves').closest('button')!);
    expect(update).toHaveBeenCalledWith({ profile_scene_id: 'scene-02' });
    expect(document.querySelector('.room__scene img')).toHaveAttribute('src', expect.stringContaining('places.sea'));
  });

  it.each([
    ['Emblems', 'Flower', 'Bird', { profile_emblem_id: 'emblem-01' }],
    ['Name colours', 'Sea breeze', 'Honey', { name_style_id: 'name-02' }],
    ['Level medals', 'Hexagon · clay', 'Shield · clay', { level_medal_id: 'medal-02' }],
    ['Celebrations', 'Sparks', 'Anemone petals', { celebration_id: 'party-02' }],
  ])('wears an open style from %s and refuses the next one', (tab, mine, locked, saved) => {
    const { update } = open();
    fireEvent.click(screen.getByText(tab).closest('button')!);
    fireEvent.click(screen.getByText(locked).closest('button')!);
    expect(update).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText(mine).closest('button')!);
    expect(update).toHaveBeenCalledWith(saved);
    expect(screen.getByText(mine).closest('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('counts every reward, open or still to come', () => {
    open();
    expect(screen.getByText('14 of 252')).toBeInTheDocument();
  });

  it('opens a topic and then one of its words', async () => {
    const { onOpenWord } = open();
    const topic = await waitFor(() => {
      const card = document.querySelector<HTMLButtonElement>('.topic-card');
      expect(card).not.toBeNull();
      return card!;
    });
    fireEvent.click(topic);
    const words = document.querySelector<HTMLElement>('.topic-words')!;
    fireEvent.click(within(words).getByText('מים'));
    expect(onOpenWord).toHaveBeenCalledWith('מים', 9);
  });
});

describe('reward catalogue', () => {
  it('names ninety different frames in every language', () => {
    expect(FRAME_FAMILIES.length * FRAME_MATERIALS.length).toBe(90);
    for (const locale of ['en', 'es', 'he'] as Locale[]) {
      expect(new Set(shelf('frame', 90, 0).map(({ id }) => frameName(id, locale))).size).toBe(90);
    }
  });

  it('holds forty different Hebrew phrases, each with its sound and meanings', () => {
    expect(PHRASE_TOTAL).toBe(40);
    const phrases = shelf('phrase', 40, 0).map(({ id }) => profilePhrase(id)!);
    expect(new Set(phrases.map((phrase) => phrase.hebrew)).size).toBe(40);
    for (const phrase of phrases) {
      expect(phrase.hebrew).toMatch(/[\u05d0-\u05ea]/);
      expect(phrase.romanization && phrase.en && phrase.es).toBeTruthy();
    }
  });
});
