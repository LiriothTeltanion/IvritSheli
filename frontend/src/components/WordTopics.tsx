// Module: words by topic
// Purpose: Let a learner browse the reviewed words as pictures, topic by topic, with their own progress on each.
// Notes: The profile shows it as an achievement and the dictionary as a way in for someone who cannot yet search.

import { useCallback, useEffect, useRef, useState } from 'react';
import { api, retryWhenBusy } from '../api';
import { useI18n } from '../i18n';
import { learnerProfileCopy } from '../learnerProfileCopy';
import type { WordProgress } from '../types';
import { DictionaryVisualCue } from './DictionaryVisualCue';
import { Icon } from './Icon';
import './learner-profile.css';

export function useWordProgress(): { words: WordProgress | null; failed: boolean; load: () => void } {
  const [words, setWords] = useState<WordProgress | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback((): void => {
    setFailed(false);
    retryWhenBusy(api.wordProgress).then(setWords).catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);
  return { words, failed, load };
}

interface WordTopicsProps {
  words: WordProgress | null;
  failed: boolean;
  onRetry: () => void;
  onOpenWord: (word: string, entryId?: number) => void;
  onPractise?: () => void;
}

export function WordTopics({ words, failed, onRetry, onOpenWord, onPractise }: WordTopicsProps): React.JSX.Element {
  const { label, locale } = useI18n();
  const copy = learnerProfileCopy(locale);
  const [topic, setTopic] = useState<string | null>(null);
  const topicRef = useRef<HTMLDivElement>(null);
  const openTopic = words?.categories.find((category) => category.category === topic);
  const chooseTopic = (next: string): void => {
    const closing = topic === next;
    setTopic(closing ? null : next);
    if (!closing) window.requestAnimationFrame(() => topicRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }));
  };

  return (
    <>
      <p>{copy.wordsNote}</p>
      {failed && <p role="alert">{copy.wordsError} <button type="button" className="text-button" onClick={onRetry}>{copy.retry}</button></p>}
      {!words && !failed && <p role="status" className="muted-copy">{copy.loadingWords}</p>}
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
            {onPractise && <button type="button" className="secondary-button" onClick={onPractise}><Icon name="play" size={16} /> {copy.practiseNow}</button>}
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
    </>
  );
}

/** The same pictures as a way into the dictionary, loaded only when someone opens it. */
export function BrowseTopics({ onOpenWord }: Pick<WordTopicsProps, 'onOpenWord'>): React.JSX.Element {
  const { words, failed, load } = useWordProgress();
  return <div className="dictionary-topics"><WordTopics words={words} failed={failed} onRetry={load} onOpenWord={onOpenWord} /></div>;
}
