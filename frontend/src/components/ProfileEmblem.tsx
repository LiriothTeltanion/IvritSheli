// Module: profile emblem and styled name
// Purpose: Show the Hebrew word a learner chose as their emblem, and their name in the colours they earned.

import { nameColours, nameStyle, profileEmblem } from '../profileStyles';
import type { Locale } from '../types';
import { paintedSource } from '../visuals/paintedWords';
import './profile-styles.css';

export function ProfileEmblem({ emblemId, locale, meaning = false }: {
  emblemId?: string | undefined;
  locale: Locale;
  /** Also write how it sounds and what it stands for. */
  meaning?: boolean;
}): React.JSX.Element | null {
  const emblem = profileEmblem(emblemId);
  if (!emblem) return null;
  return (
    <span className="emblem">
      <img src={paintedSource(emblem.picture, 'small')} alt="" width={360} height={270} loading="lazy" decoding="async" draggable={false} />
      <span className="emblem__words">
        <b lang="he" dir="rtl">{emblem.hebrew}</b>
        {meaning && <small>{locale === 'he' ? emblem.meaning.he : <>{emblem.word[locale]} · {emblem.meaning[locale]}</>}</small>}
      </span>
    </span>
  );
}

export function StyledName({ styleId, children }: { styleId?: string | undefined; children: string }): React.JSX.Element {
  const style = nameStyle(styleId);
  return style
    ? <span className={`name-style ${style.flows ? 'name-style--flows' : ''}`} style={nameColours(style)}>{children}</span>
    : <>{children}</>;
}
