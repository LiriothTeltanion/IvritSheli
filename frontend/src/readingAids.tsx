// Module: reading aids
// Purpose: Apply the learner's niqqud and transliteration choices on every screen, and fade both
//          supports as a word becomes familiar.

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useI18n } from './i18n';
import { stripNiqqud } from './practiceAnswers';
import type { Locale, Profile } from './types';

/** Successful reviews in a row after which a word counts as familiar. */
export const FAMILIAR_AFTER = 2;

export interface ReadingAids {
  niqqud: Profile['niqqud_mode'];
  transliteration: Profile['transliteration_mode'];
}

const ReadingAidsContext = createContext<ReadingAids>({ niqqud: 'always', transliteration: 'always' });

export function ReadingAidsProvider({
  niqqud,
  transliteration,
  children,
}: ReadingAids & { children: ReactNode }): React.JSX.Element {
  const value = useMemo(() => ({ niqqud, transliteration }), [niqqud, transliteration]);
  return <ReadingAidsContext.Provider value={value}>{children}</ReadingAidsContext.Provider>;
}

/** Return the spelling to display: pointed, or the reviewed plain one when points are not wanted. */
export function useHebrewSpelling(): (pointed: string, plain?: string | null, familiar?: boolean) => string {
  const { niqqud } = useContext(ReadingAidsContext);
  return (pointed, plain, familiar = false) => (
    niqqud === 'hidden' || (niqqud === 'difficult' && familiar)
      ? plain || stripNiqqud(pointed)
      : pointed
  );
}

const revealLabel = {
  en: 'Show pronunciation',
  es: 'Ver pronunciación',
  he: 'הצגת ההגייה',
} satisfies Record<Locale, string>;

interface TransliterationProps {
  text: string | null | undefined;
  /** Reference screens show the aid unless it is hidden; practice asks for a try first. */
  familiar?: boolean;
  className?: string;
  as?: 'p' | 'span' | 'small';
}

export function Transliteration({
  text,
  familiar = false,
  className,
  as: Tag = 'span',
}: TransliterationProps): React.JSX.Element | null {
  const { locale } = useI18n();
  const { transliteration } = useContext(ReadingAidsContext);
  const [shownFor, setShownFor] = useState<string | null>(null);
  if (!text || transliteration === 'hidden') return null;
  if (transliteration === 'hints' && familiar && shownFor !== text) {
    return (
      <button type="button" className="text-button reading-aid-reveal" onClick={() => setShownFor(text)}>
        {revealLabel[locale]}
      </button>
    );
  }
  return <Tag className={className} dir="ltr">{text}</Tag>;
}
