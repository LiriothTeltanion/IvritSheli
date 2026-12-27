// Module: learner profile
// Purpose: One page that shows who the learner is becoming in Hebrew: streak, words by topic, rewards and plan.
// Notes: Experience is earned by practising, never bought, and a reward never locks again. The server decides what is
//        unlocked. In the read-only demo a visitor can try every unlocked look, and nothing is saved.

import { useMemo, useRef, useState } from 'react';
import { api } from '../api';
import { useAvatarUrl } from '../hooks/useAvatarUrl';
import { useI18n } from '../i18n';
import { learnerProfileCopy } from '../learnerProfileCopy';
import { frameName, profilePhrase, profileScene } from '../profileRewards';
import type {
  CefrBand, CurriculumTrack, GamificationStatus, LearnerMode, Profile, ProgressData, Reward,
} from '../types';
import { AvatarFrame } from './AvatarFrame';
import { AvatarStudio } from './AvatarStudio';
import { ChoiceGroup } from './ChoiceGroup';
import { Icon } from './Icon';
import { ProfileEmblem, StyledName } from './ProfileEmblem';
import { RoomScene } from './WordPicture';
import { ProfilePhraseBadge } from './ProfilePhraseBadge';
import { StyleShelf } from './StyleShelf';
import { TrophyRoom } from './TrophyRoom';
import { useWordProgress, WordTopics } from './WordTopics';
import { XPBar } from './XPBar';
import { paintedSource } from '../visuals/paintedWords';
import './learner-profile.css';

interface ProfilePanelProps {
  profile: Profile;
  learnerName: string;
  avatarUrl?: string | null | undefined;
  avatarId?: string | undefined;
  onAvatarChange?: (avatarId: string | undefined) => void;
  gamification: GamificationStatus;
  progress: ProgressData;
  readOnly: boolean;
  onProfileChange: (profile: Profile) => void;
  onOpenWord: (word: string, entryId?: number) => void;
  onPractise: () => void;
  onOpenSettings: () => void;
}

const STYLES = {
  emblems: { kind: 'emblem', field: 'profile_emblem_id' },
  names: { kind: 'name', field: 'name_style_id' },
  medals: { kind: 'medal', field: 'level_medal_id' },
  parties: { kind: 'party', field: 'celebration_id' },
} as const;
type StyleShelfName = keyof typeof STYLES;
type StyleField = (typeof STYLES)[StyleShelfName]['field'];
type ShelfName = 'frames' | 'scenes' | 'phrases' | StyleShelfName;
type Look = Pick<Profile, 'avatar_frame_id' | 'profile_phrase_id' | 'profile_scene_id' | StyleField>;

const CALENDAR_DAYS = 35;
const LEVELS: readonly CefrBand[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const MINUTES = [5, 10, 15, 20, 30, 45] as const;
const TRACKS: readonly CurriculumTrack[] = ['modern_conversation', 'pointed_reading', 'formal_professional'];
const GUIDES: readonly LearnerMode[] = ['guided', 'explorer', 'experienced'];

/** Scenes three to twenty-two arrive every five levels. The server holds the same rule and has the last word. */
function sceneLevel(id: string): number {
  return Math.max(1, (Number(id.slice(-2)) - 2) * 5);
}

/** The days the calendar shows, oldest first and ending today. */
function calendarDays(today: Date): string[] {
  const last = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Array.from({ length: CALENDAR_DAYS }, (_, index) =>
    new Date(last - (CALENDAR_DAYS - 1 - index) * 86_400_000).toISOString().slice(0, 10));
}

export function ProfilePanel({
  profile, learnerName, avatarUrl: photoUrl, avatarId, onAvatarChange, gamification, progress, readOnly,
  onProfileChange, onOpenWord, onPractise, onOpenSettings,
}: ProfilePanelProps): React.JSX.Element {
  const { label, locale } = useI18n();
  const avatarUrl = useAvatarUrl(avatarId, photoUrl);
  const copy = learnerProfileCopy(locale);
  const { words, failed: wordsFailed, load: loadWords } = useWordProgress();
  const [shelf, setShelf] = useState<ShelfName>('frames');
  const [showLocked, setShowLocked] = useState(true);
  // What the learner sees at once. The saved profile replaces it, or a failed save takes it back.
  const [trying, setTrying] = useState<Look>({});
  const [notice, setNotice] = useState<'saved' | 'error' | null>(null);
  const planRef = useRef<HTMLElement>(null);
  const avatarRef = useRef<HTMLElement>(null);

  const frameId = trying.avatar_frame_id ?? profile.avatar_frame_id;
  const phraseId = trying.profile_phrase_id ?? profile.profile_phrase_id;
  const sceneId = trying.profile_scene_id ?? profile.profile_scene_id;
  const look = (field: StyleField): string | undefined => trying[field] ?? profile[field];
  const { frames = [], phrases = [], scenes = [], emblems = [], names = [], medals = [], parties = [] } = gamification.rewards ?? {};
  const collections: Record<ShelfName, Reward[]> = { frames, scenes, phrases, emblems, names, medals, parties };
  const style = shelf === 'frames' || shelf === 'scenes' || shelf === 'phrases' ? null : STYLES[shelf];
  const everything = Object.values(gamification.rewards ?? {}).flat();
  const nextScene = scenes.find((scene) => !scene.unlocked);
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
  const number = new Intl.NumberFormat(dateLocale);

  const visible = (rewards: Reward[]): Reward[] => showLocked ? rewards : rewards.filter((reward) => reward.unlocked);

  return (
    <div className="learner-profile stagger-in">
      <section className="learner-hero card room" aria-labelledby="learner-profile-title">
        <RoomScene picture={profileScene(sceneId)?.picture ?? 'nature.desert'} />
        <AvatarFrame className="learner-hero__avatar" frameId={frameId} imageUrl={avatarUrl} initial={learnerName.slice(0, 1).toUpperCase()} level={gamification.xp.level} medalId={look('level_medal_id')} />
        <div className="learner-hero__who">
          <span className="eyebrow"><Icon name="sparkles" size={16} /> {copy.eyebrow}</span>
          <h1 id="learner-profile-title"><StyledName styleId={look('name_style_id')}>{learnerName}</StyledName></h1>
          <div className="learner-hero__badges">
            <ProfileEmblem emblemId={look('profile_emblem_id')} locale={locale} meaning />
            {phraseId
              ? <ProfilePhraseBadge phraseId={phraseId} locale={locale} meaning />
              : <p className="learner-hero__hint">{copy.noPhrase}</p>}
          </div>
          <p className="learner-rank">
            <strong>{copy.levelOf(gamification.xp.level, gamification.xp.max_level ?? 100)}</strong>
            <span>{copy.ranks[Math.min(copy.ranks.length - 1, Math.floor((gamification.xp.level - 1) / 10))]}</span>
          </p>
          <XPBar xp={gamification.xp} />
          <p className="learner-hero__next">
            {gamification.xp.next_threshold > totalXp ? copy.toNextLevel(gamification.xp.next_threshold - totalXp, gamification.xp.level + 1) : copy.topLevel}
            {' · '}
            {nextFrame ? copy.nextFrame(nextFrame.required_xp - totalXp) : copy.allFrames}
            {nextScene && <>{' · '}{copy.nextScene(sceneLevel(nextScene.id))}</>}
          </p>
          <div className="learner-hero__actions">
            <button type="button" className="primary-button" onClick={() => avatarRef.current?.scrollIntoView?.({ behavior: 'smooth' })}>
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
        <WordTopics words={words} failed={wordsFailed} onRetry={loadWords} onOpenWord={onOpenWord} onPractise={onPractise} />
      </section>

      {gamification.rewards?.trophies && (
        <TrophyRoom trophies={gamification.rewards.trophies} steps={gamification.word_steps ?? 0} locale={locale} onUse={() => avatarRef.current?.scrollIntoView?.({ behavior: 'smooth' })} />
      )}

      <section className="card learner-avatar" ref={avatarRef} aria-labelledby="learner-avatar-title">
        <header className="section-heading">
          <div><span className="eyebrow"><Icon name="sparkles" size={16} /> {copy.avatarEyebrow}</span><h2 id="learner-avatar-title">{copy.avatarTitle}</h2></div>
        </header>
        <p>{readOnly ? copy.avatarDemo : copy.avatarNote}</p>
        <AvatarStudio
          value={avatarId}
          photoUrl={photoUrl}
          frameId={frameId}
          level={gamification.xp.level}
          wordSteps={gamification.word_steps}
          initial={learnerName.slice(0, 1).toUpperCase()}
          onChange={(next) => onAvatarChange?.(next)}
        />
      </section>

      <section className="card learner-rewards" aria-labelledby="learner-rewards-title">
        <header className="section-heading">
          <div><span className="eyebrow"><Icon name="trophy" size={16} /> {copy.rewardsEyebrow}</span><h2 id="learner-rewards-title">{copy.rewardsTitle}</h2></div>
          <span className="count-chip">{copy.unlockedOf(everything.filter((item) => item.unlocked).length, everything.length)}</span>
        </header>
        <p>{readOnly ? copy.demoTry : copy.rewardsNote}</p>
        <div className="learner-rewards__bar">
          <ChoiceGroup
            className="learner-rewards__tabs"
            value={shelf}
            onChange={setShelf}
            label={copy.rewardsTitle}
            options={(Object.entries(collections) as [ShelfName, Reward[]][]).filter(([, items]) => items.length > 0).map(([value, items]) => ({
              value,
              label: <>{copy[value]} <small>{copy.unlockedOf(items.filter((item) => item.unlocked).length, items.length)}</small></>,
            }))}
          />
          <button type="button" className="text-button" aria-pressed={!showLocked} onClick={() => setShowLocked((current) => !current)}>
            {showLocked ? copy.hideLocked : copy.showLocked}
          </button>
        </div>
        <p className="learner-rewards__notice" role="status">{notice === 'saved' ? copy.saved : notice === 'error' ? copy.saveError : ''}</p>
        {style && (
          <StyleShelf
            key={shelf}
            kind={style.kind}
            items={visible(collections[shelf])}
            value={look(style.field)}
            onWear={(id) => wear({ [style.field]: id })}
            locale={locale}
            learnerName={learnerName}
            avatarUrl={avatarUrl}
            frameId={frameId}
            level={gamification.xp.level}
          />
        )}
        {shelf === 'scenes' && (
          <ul className="scene-shelf">
            {visible(scenes).map((scene) => {
              const design = profileScene(scene.id);
              const worn = sceneId ? sceneId === scene.id : scene.id === 'scene-01';
              return design && (
                <li key={scene.id}>
                  <button
                    type="button"
                    className={`reward-tile scene-tile ${scene.unlocked ? '' : 'is-locked'} ${worn ? 'is-worn' : ''}`}
                    aria-pressed={worn}
                    aria-disabled={!scene.unlocked}
                    onClick={() => { if (scene.unlocked) wear({ profile_scene_id: scene.id }); }}
                  >
                    <img src={paintedSource(design.picture, 'small')} alt="" width={360} height={270} loading="lazy" decoding="async" draggable={false} />
                    <strong>{design.name[locale]}</strong>
                    <small>{scene.unlocked ? worn ? copy.wearing : copy.wear : copy.atLevel(sceneLevel(scene.id))}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {shelf === 'frames' && (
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
        )}
        {shelf === 'phrases' && (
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
