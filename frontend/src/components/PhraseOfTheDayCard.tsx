// Module: phrase of the day card
// Purpose: Show one short curated Hebrew sentence on Today, with its five-word glossary.
// Notes: Spec in docs/specs/phrase-of-the-day.md (issue #110). The list is bundled,
// selection is deterministic by local day, and the last shown phrase is cached on
// this device only, so the card keeps working offline. No network, no tracking.

import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import {
  PHRASE_OF_THE_DAY_CACHE_KEY,
  selectPhraseOfTheDay,
  serializeCachedPhrase,
  type PhraseOfTheDaySelection,
} from '../phraseOfTheDay';
import { createHebrewUtterance } from '../voicePreference';
import { Icon } from './Icon';
import './phrase-of-the-day.css';

interface PhraseOfTheDayCardProps {
  /** Injectable for tests; production reads the learner's local day. */
  date?: Date;
  /** Injectable for tests; production reads the browser's online state once. */
  offline?: boolean;
  /** Injectable for tests; production reads the locally cached phrase. */
  cachedRaw?: string | null;
}

function readCachedPhrase(): string | null {
  try {
    return window.localStorage.getItem(PHRASE_OF_THE_DAY_CACHE_KEY);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies). The card
    // still shows today's bundled phrase; only the offline cache is lost.
    return null;
  }
}

export function PhraseOfTheDayCard({
  date,
  offline,
  cachedRaw,
}: PhraseOfTheDayCardProps = {}): React.JSX.Element | null {
  const { locale, t } = useI18n();
  const [selection] = useState<PhraseOfTheDaySelection | null>(() => selectPhraseOfTheDay({
    date: date ?? new Date(),
    cachedRaw: cachedRaw === undefined ? readCachedPhrase() : cachedRaw,
    offline: offline ?? (typeof navigator !== 'undefined' && !navigator.onLine),
  }));

  const [voiceUnavailable, setVoiceUnavailable] = useState(false);

  useEffect(() => () => {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // Some embedded browsers expose a partial speech-synthesis object.
    }
  }, []);

  const listen = (): void => {
    if (!selection) return;
    const synthesis = window.speechSynthesis as SpeechSynthesis | undefined;
    if (
      !synthesis
      || typeof synthesis.speak !== 'function'
      || typeof globalThis.SpeechSynthesisUtterance !== 'function'
    ) {
      setVoiceUnavailable(true);
      return;
    }
    try {
      synthesis.cancel();
      synthesis.speak(createHebrewUtterance(selection.phrase.hebrew, synthesis.getVoices()));
      setVoiceUnavailable(false);
    } catch {
      setVoiceUnavailable(true);
    }
  };

  useEffect(() => {
    if (!selection || selection.fromCache) return;
    try {
      window.localStorage.setItem(
        PHRASE_OF_THE_DAY_CACHE_KEY,
        serializeCachedPhrase(selection.phrase),
      );
    } catch {
      // Same storage guard as the read above: caching is best-effort.
    }
  }, [selection]);

  // Empty curated list: omit the card entirely, never a placeholder sentence.
  if (!selection) return null;
  const { phrase, fromCache } = selection;

  return (
    <section className="phrase-of-the-day card" aria-labelledby="phrase-of-the-day-title">
      <header className="section-heading">
        <div>
          <span className="eyebrow"><Icon name="sparkles" size={16} /> {t('phraseOfTheDayEyebrow')}</span>
          <h2 id="phrase-of-the-day-title">{t('phraseOfTheDayTitle')}</h2>
        </div>
        <span className="phrase-of-the-day__source">
          <Icon name="book" size={15} /> {t('phraseOfTheDaySource')}
        </span>
      </header>

      <p className="phrase-of-the-day__sentence" lang="he" dir="rtl">{phrase.hebrew}</p>

      <div className="phrase-of-the-day__listen">
        <button
          type="button"
          className="phrase-of-the-day__listen-button"
          onClick={listen}
          aria-label={`${t('phraseOfTheDayListen')}: ${phrase.hebrew}`}
        >
          <Icon name="volume" size={18} /> {t('phraseOfTheDayListen')}
        </button>
        {voiceUnavailable && (
          <p className="phrase-of-the-day__voice-unavailable" role="status">
            {t('phraseOfTheDayVoiceUnavailable')}
          </p>
        )}
      </div>

      <h3 className="phrase-of-the-day__glossary-title">{t('phraseOfTheDayGlossary')}</h3>
      <ul className="phrase-of-the-day__glossary">
        {phrase.glossary.map((entry, index) => (
          <li key={`${entry.he}-${index}`}>
            <strong lang="he" dir="rtl">{entry.he}</strong>
            {locale === 'he' ? (
              <span>
                <span lang="en" dir="ltr">{entry.en}</span>
                {' · '}
                <span lang="es" dir="ltr">{entry.es}</span>
              </span>
            ) : (
              <span lang={locale}>{entry[locale]}</span>
            )}
          </li>
        ))}
      </ul>

      {fromCache && (
        <p className="phrase-of-the-day__cached">
          <Icon name="offline" size={15} /> {t('phraseOfTheDayCached')}
        </p>
      )}
    </section>
  );
}
