// Module: learner profile
// Purpose: One page that shows who the learner is becoming in Hebrew: streak, words by topic, rewards and plan.
// Notes: Experience is earned by practising, never bought, and a reward never locks again. The server decides what is
//        unlocked. In the read-only demo a visitor can try every unlocked look, and nothing is saved.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, retryWhenBusy } from '../api';
import { useI18n } from '../i18n';
import { learnerProfileCopy } from '../learnerProfileCopy';
import { frameName, profilePhrase } from '../profileRewards';
import type {
  CefrBand, CurriculumTrack, GamificationStatus, LearnerMode, Profile, ProgressData, Reward, WordProgress,
} from '../types';
import { AvatarFrame } from './AvatarFrame';
import { ChoiceGroup } from './ChoiceGroup';
import { DictionaryVisualCue } from './DictionaryVisualCue';
import { Icon } from './Icon';
import { ProfilePhraseBadge } from './ProfilePhraseBadge';
import { XPBar } from './XPBar';
import './learner-profile.css';

interface ProfilePanelProps {
  profile: Profile;
  learnerName: string;
  avatarUrl?: string | null | undefined;
  gamification: GamificationStatus;
  progress: ProgressData;
  readOnly: boolean;
  onProfileChange: (profile: Profile) => void;
  onOpenWord: (word: string, entryId?: number) => void;
  onPractise: () => void;
  onOpenSettings: () => void;
}

type Look = Pick<Profile, 'avatar_frame_id' | 'profile_phrase_id'>;

const CALENDAR_DAYS = 35;
const LEVELS: readonly CefrBand[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const MINUTES = [5, 10, 15, 20, 30, 45] as const;
const TRACKS: readonly CurriculumTrack[] = ['modern_conversation', 'pointed_reading', 'formal_professional'];
const GUIDES: readonly LearnerMode[] = ['guided', 'explorer', 'experienced'];

/** The days the calendar shows, oldest first and ending today. */
function calendarDays(today: Date): string[] {
  const last = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Array.from({ length: CALENDAR_DAYS }, (_, index) =>
    new Date(last - (CALENDAR_DAYS - 1 - index) * 86_400_000).toISOString().slice(0, 10));
}

export function ProfilePanel({
  profile, learnerName, avatarUrl, gamification, progress, readOnly,
  onProfileChange, onOpenWord, onPractise, onOpenSettings,
}: ProfilePanelProps): React.JSX.Element {
  const { label, locale } = useI18n();
  const copy = learnerProfileCopy(locale);
  const [words, setWords] = useState<WordProgress | null>(null);
  const [wordsFailed, setWordsFailed] = useState(false);
  const [topic, setTopic] = useState<string | null>(null);
  const [shelf, setShelf] = useState<'frames' | 'phrases'>('frames');
  const [showLocked, setShowLocked] = useState(true);
  // What the learner sees at once. The saved profile replaces it, or a failed save takes it back.
  const [trying, setTrying] = useState<Look>({});
  const [notice, setNotice] = useState<'saved' | 'error' | null>(null);
  const rewardsRef = useRef<HTMLElement>(null);
  const planRef = useRef<HTMLElement>(null);
  const topicRef = useRef<HTMLDivElement>(null);

  const loadWords = useCallback((): void => {
    setWordsFailed(false);
    retryWhenBusy(api.wordProgress).then(setWords).catch(() => setWordsFailed(true));
  }, []);
  useEffect(loadWords, [loadWords]);

  const frameId = trying.avatar_frame_id ?? profile.avatar_frame_id;
  const phraseId = trying.profile_phrase_id ?? profile.profile_phrase_id;
  const { frames = [], phrases = [] } = gamification.rewards ?? {};
  const totalXp = gamification.xp.total;
  const nextFrame = frames.find((frame) => !frame.unlocked);
  const unlockedMilestones = gamification.achievements.filter((item) => item.unlocked).length;

  const save = (change: Partial<Profile>): void => {
    setNotice(null);
    if (readOnly) return;
    api.updateProfile(change).then((next) => {
      onProfileChange(next);
      setTrying({});
      setNotice('saved');
    }).catch(() => {
      setTrying({});
      setNotice('error');
    });
  };
  const wear = (change: Look): void => {
    setTrying((current) => ({ ...current, ...change }));
    save(change);
  };

  const practised = useMemo(
    () => new Map(progress.activity.map((item) => [item.day, item.attempts])),
    [progress.activity],
  );
  const days = calendarDays(new Date());
  const activeDays = days.filter((day) => (practised.get(day) ?? 0) > 0).length;
  const busiest = Math.max(1, ...days.map((day) => practised.get(day) ?? 0));
  const dateLocale = locale === 'he' ? 'he-IL' : locale === 'es' ? 'es-ES' : 'en-GB';
  const dayName = new Intl.DateTimeFormat(dateLocale, { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const openTopic = words?.categories.find((category) => category.category === topic);
  const number = new Intl.NumberFormat(dateLocale);

  const chooseTopic = (next: string): void => {
    const closing = topic === next;
    setTopic(closing ? null : next);
    if (!closing) window.requestAnimationFrame(() => topicRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }));
  };

  const visible = (rewards: Reward[]): Reward[] => showLocked ? rewards : rewards.filter((reward) => reward.unlocked);

  return (
    <div className="learner-profile stagger-in">
      <section className="learner-hero card" aria-labelledby="learner-profile-title">
        <AvatarFrame className="learner-hero__avatar" frameId={frameId} imageUrl={avatarUrl} initial={learnerName.slice(0, 1).toUpperCase()} />
        <div className="learner-hero__who">
          <span className="eyebrow"><Icon name="sparkles" size={16} /> {copy.eyebrow}</span>
          <h1 id="learner-profile-title">{learnerName}</h1>
          {phraseId
            ? <ProfilePhraseBadge phraseId={phraseId} locale={locale} meaning />
            : <p className="learner-hero__hint">{copy.noPhrase}</p>}
          <p className="learner-rank">
            <strong>{copy.levelOf(gamification.xp.level, gamification.xp.max_level ?? 100)}</strong>
            <span>{copy.ranks[Math.min(copy.ranks.length - 1, Math.floor((gamification.xp.level - 1) / 10))]}</span>
          </p>
          <XPBar xp={gamification.xp} />
          <p className="learner-hero__next">
            {gamification.xp.next_threshold > totalXp ? copy.toNextLevel(gamification.xp.next_threshold - totalXp, gamification.xp.level + 1) : copy.topLevel}
            {' · '}
            {nextFrame ? copy.nextFrame(nextFrame.required_xp - totalXp) : copy.allFrames}
          </p>
          <div className="learner-hero__actions">
            <button type="button" className="primary-button" onClick={() => rewardsRef.current?.scrollIntoView?.({ behavior: 'smooth' })}>
              <Icon name="sparkles" size={17} /> {copy.changeLook}
            </button>
            <button type="button" className="secondary-button" onClick={() => planRef.current?.scrollIntoView?.({ behavior: 'smooth' })}>
              <Icon name="target" size={17} /> {copy.myPlan}
            </button>
          </div>
        </div>
      </section>

      <dl className="learner-stats">
        <div className="card learner-stat learner-stat--streak"><Icon name="flame" size={24} /><dd>{number.format(gamification.streak_days)}</dd><dt>{copy.streak}</dt></div>
        <div className="card learner-stat learner-stat--xp"><Icon name="sparkles" size={24} /><dd>{number.format(totalXp)}</dd><dt>{copy.xp}</dt></div>
        <div className="card learner-stat learner-stat--words"><Icon name="book" size={24} /><dd>{words ? <>{number.format(words.started)}<small>/{words.total}</small></> : '…'}</dd><dt>{copy.wordsStarted}</dt></div>
        <div className="card learner-stat learner-stat--mastered"><Icon name="brain" size={24} /><dd>{words ? number.format(words.mastered) : '…'}</dd><dt>{copy.wordsMastered}</dt></div>
        <div className="card learner-stat learner-stat--milestones"><Icon name="trophy" size={24} /><dd>{unlockedMilestones}<small>/{gamification.achievements.length}</small></dd><dt>{copy.milestones}</dt></div>
      </dl>

      <section className="card learner-calendar" aria-labelledby="learner-calendar-title">
        <header className="section-heading">
          <div><span className="eyebrow"><Icon name="flame" size={16} /> {copy.streak}</span><h2 id="learner-calendar-title">{copy.calendarTitle}</h2></div>
          <span className="count-chip">{gamification.streak_days}</span>
        </header>
        <p>{copy.calendarNote(activeDays)} {copy.streakHint} {copy.levelHint}</p>
        <ol className="learner-calendar__days">
          {days.map((day, index) => {
            const attempts = practised.get(day) ?? 0;
            const heat = attempts === 0 ? 0 : Math.max(1, Math.ceil(attempts / busiest * 4));
            return (
              <li key={day} className={index === days.length - 1 ? 'is-today' : ''} data-heat={heat} title={copy.calendarDay(dayName.format(new Date(`${day}T00:00Z`)), attempts)}>
                <span aria-hidden="true">{Number(day.slice(8))}</span>
                <span className="sr-only">{copy.calendarDay(dayName.format(new Date(`${day}T00:00Z`)), attempts)}</span>
              </li>
            );
          })}
        </ol>
        <div className="learner-calendar__scale" aria-hidden="true">{copy.less}{[0, 1, 2, 3, 4].map((heat) => <i key={heat} data-heat={heat} />)}{copy.more}</div>
      </section>

      <section className="card learner-words" aria-labelledby="learner-words-title">
        <header className="section-heading">
          <div><span className="eyebrow"><Icon name="book" size={16} /> {copy.wordsEyebrow}</span><h2 id="learner-words-title">{copy.wordsTitle}</h2></div>
          {words && <span className="count-chip">{words.started}/{words.total}</span>}
        </header>
        <p>{copy.wordsNote}</p>
        {wordsFailed && <p role="alert">{copy.wordsError} <button type="button" className="text-button" onClick={loadWords}>{copy.retry}</button></p>}
        {!words && !wordsFailed && <p role="status" className="muted-copy">{copy.loadingWords}</p>}
        {words && (
          <ul className="topic-grid">
            {words.categories.map((category) => {
              const cover = category.words.find((word) => word.visual)?.visual;
              const share = Math.round(category.started / category.total * 100);
              const mastered = Math.round(category.mastered / category.total * 100);
              const name = label(category.category);
              return (
                <li key={category.category}>
                  <button
                    type="button"
                    className={`topic-card ${topic === category.category ? 'is-open' : ''}`}
                    aria-expanded={topic === category.category}
                    onClick={() => chooseTopic(category.category)}
                  >
                    {cover && <DictionaryVisualCue visual={cover} locale={locale} size="thumbnail" decorative />}
                    <span className="topic-card__text">
                      <strong>{name}</strong>
                      <span><span aria-hidden="true">{category.started}/{category.total}</span><span className="sr-only">{copy.wordsOf(category.started, category.total)}. {copy.masteredCount(category.mastered)}.</span>{category.due > 0 && <em>{copy.dueCount(category.due)}</em>}</span>
                      <span className="topic-card__bar"><i style={{ inlineSize: `${share}%` }} /><b style={{ inlineSize: `${mastered}%` }} /></span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {openTopic && (
          <div className="topic-words" ref={topicRef} role="region" aria-label={label(openTopic.category)}>
            <header>
              <h3>{label(openTopic.category)}</h3>
              <span>{copy.wordsOf(openTopic.started, openTopic.total)} · {copy.masteredCount(openTopic.mastered)}</span>
              <button type="button" className="secondary-button" onClick={onPractise}><Icon name="play" size={16} /> {copy.practiseNow}</button>
              <button type="button" className="icon-button" aria-label={copy.closeTopic} onClick={() => setTopic(null)}><Icon name="close" size={17} /></button>
            </header>
            <ul>
              {openTopic.words.map((word) => (
                <li key={word.entry_id}>
                  <button type="button" className={`topic-word topic-word--${word.status}`} onClick={() => onOpenWord(word.hebrew, word.entry_id)}>
                    {word.visual && <DictionaryVisualCue visual={word.visual} locale={locale} size="thumbnail" decorative />}
                    <strong lang="he" dir="rtl">{word.hebrew}</strong>
                    {locale !== 'he' && <span className="topic-word__meaning">{locale === 'es' ? word.translation_es ?? word.translation_en : word.translation_en}</span>}
                    <span className="word-level" role="img" aria-label={copy.wordLevel(word.level)} style={{ '--level': word.level } as React.CSSProperties} />
                    <em>{copy.status[word.status]}</em>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="card learner-rewards" ref={rewardsRef} aria-labelledby="learner-rewards-title">
        <header className="section-heading">
          <div><span className="eyebrow"><Icon name="trophy" size={16} /> {copy.rewardsEyebrow}</span><h2 id="learner-rewards-title">{copy.rewardsTitle}</h2></div>
        </header>
        <p>{readOnly ? copy.demoTry : copy.rewardsNote}</p>
        <div className="learner-rewards__bar">
          <ChoiceGroup
            className="learner-rewards__tabs"
            value={shelf}
            onChange={setShelf}
            label={copy.rewardsTitle}
            options={([['frames', frames], ['phrases', phrases]] as const).map(([value, items]) => ({
              value,
              label: <>{copy[value]} <small>{copy.unlockedOf(items.filter((item) => item.unlocked).length, items.length)}</small></>,
            }))}
          />
          <button type="button" className="text-button" aria-pressed={!showLocked} onClick={() => setShowLocked((current) => !current)}>
            {showLocked ? copy.hideLocked : copy.showLocked}
          </button>
        </div>
        <p className="learner-rewards__notice" role="status">{notice === 'saved' ? copy.saved : notice === 'error' ? copy.saveError : ''}</p>
        {shelf === 'frames' ? (
          <ul className="frame-shelf">
            <li>
              <button type="button" className={`reward-tile ${frameId ? '' : 'is-worn'}`} aria-pressed={!frameId} onClick={() => wear({ avatar_frame_id: '' })}>
                <AvatarFrame imageUrl={avatarUrl} initial={learnerName.slice(0, 1).toUpperCase()} />
                <strong>{copy.none}</strong>
              </button>
            </li>
            {visible(frames).map((frame) => (
              <li key={frame.id}>
                <button
                  type="button"
                  className={`reward-tile ${frame.unlocked ? '' : 'is-locked'} ${frameId === frame.id ? 'is-worn' : ''}`}
                  aria-pressed={frameId === frame.id}
                  aria-disabled={!frame.unlocked}
                  onClick={() => { if (frame.unlocked) wear({ avatar_frame_id: frame.id }); }}
                >
                  <AvatarFrame frameId={frame.id} imageUrl={avatarUrl} initial={learnerName.slice(0, 1).toUpperCase()} />
                  <strong>{frameName(frame.id, locale)}</strong>
                  <small>{frame.unlocked ? frameId === frame.id ? copy.wearing : copy.wear : copy.locked(frame.required_xp)}</small>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="phrase-shelf">
            <li>
              <button type="button" className={`reward-tile ${phraseId ? '' : 'is-worn'}`} aria-pressed={!phraseId} onClick={() => wear({ profile_phrase_id: '' })}>
                <strong>{copy.none}</strong>
              </button>
            </li>
            {visible(phrases).filter((phrase) => profilePhrase(phrase.id)).map((phrase) => (
              <li key={phrase.id}>
                <button
                  type="button"
                  className={`reward-tile ${phrase.unlocked ? '' : 'is-locked'} ${phraseId === phrase.id ? 'is-worn' : ''}`}
                  aria-pressed={phraseId === phrase.id}
                  aria-disabled={!phrase.unlocked}
                  onClick={() => { if (phrase.unlocked) wear({ profile_phrase_id: phrase.id }); }}
                >
                  <ProfilePhraseBadge phraseId={phrase.id} locale={locale} meaning />
                  <small>{phrase.unlocked ? phraseId === phrase.id ? copy.wearing : copy.wear : copy.locked(phrase.required_xp)}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card learner-plan" ref={planRef} aria-labelledby="learner-plan-title">
        <header className="section-heading">
          <div><span className="eyebrow"><Icon name="target" size={16} /> {copy.planEyebrow}</span><h2 id="learner-plan-title">{copy.planTitle}</h2></div>
        </header>
        <p>{copy.planNote}</p>
        <div className="learner-plan__grid">
          <div><h3>{copy.planLevel}</h3>
            <ChoiceGroup className="plan-choices" disabled={readOnly} value={(profile.cefr_band ?? profile.hebrew_level) as CefrBand} label={copy.planLevel}
              options={LEVELS.map((value) => ({ value, label: value }))} onChange={(value) => save({ cefr_band: value })} /></div>
          <div><h3>{copy.planMinutes}</h3>
            <ChoiceGroup className="plan-choices" disabled={readOnly} value={profile.daily_minutes} label={copy.planMinutes}
              options={[...new Set([...MINUTES, profile.daily_minutes])].sort((a, b) => a - b).map((value) => ({ value, label: copy.minutes(value) }))}
              onChange={(value) => save({ daily_minutes: value })} /></div>
          <div><h3>{copy.planTrack}</h3>
            <ChoiceGroup className="plan-choices" disabled={readOnly} value={profile.curriculum_track ?? 'modern_conversation'} label={copy.planTrack}
              options={TRACKS.map((value) => ({ value, label: copy.tracks[value] }))} onChange={(value) => save({ curriculum_track: value })} /></div>
          <div><h3>{copy.planGuide}</h3>
            <ChoiceGroup className="plan-choices" disabled={readOnly} value={profile.learner_mode ?? 'guided'} label={copy.planGuide}
              options={GUIDES.map((value) => ({ value, label: copy.guides[value] }))} onChange={(value) => save({ learner_mode: value })} /></div>
        </div>
        <button type="button" className="secondary-button" onClick={onOpenSettings}><Icon name="settings" size={17} /> {copy.moreSettings}</button>
      </section>
    </div>
  );
}
