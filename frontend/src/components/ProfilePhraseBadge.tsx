// Module: Hebrew phrase badge
// Purpose: Show one of the colourful Hebrew sayings a learner can wear under their name.

import { profilePhrase } from '../profileRewards';
import type { Locale } from '../types';
import './learner-profile.css';

export function ProfilePhraseBadge({ phraseId, locale, meaning = false }: {
  phraseId?: string | undefined;
  locale: Locale;
  /** Also write how it sounds and what it means. */
  meaning?: boolean;
}): React.JSX.Element | null {
  const phrase = profilePhrase(phraseId);
  if (!phrase) return null;
  const translation = locale === 'es' ? phrase.es : phrase.en;
  return (
    <span className="phrase-badge-wrap">
      <span className={`phrase-badge phrase-badge--${phrase.style}`} lang="he" dir="rtl">{phrase.hebrew}</span>
      {meaning && (
        <small className="phrase-badge-meaning" dir="ltr">
          <i>{phrase.romanization}</i>{locale !== 'he' && <> · {translation}</>}
        </small>
      )}
    </span>
  );
}
