// Module: pictures for lists and rooms
// Purpose: Give a saved word its painting wherever only its Hebrew is known, and give each room of the app one scene.
// Notes: Both are decoration next to text that already carries the meaning, so they stay out of the reading order.
//        A room's scene settles once when it opens. Movement lives in rooms.css and stops with reduced motion.

import { useI18n } from '../i18n';
import { paintedSource } from '../visuals/paintedWords';
import { pictureKey } from '../visuals/wordPictures';
import { DictionaryVisualCue } from './DictionaryVisualCue';
import './rooms.css';

const NO_ALT = { en: '', es: '', he: '' };

export function WordPicture({ hebrew, className = '' }: { hebrew: string; className?: string }): React.JSX.Element | null {
  const { locale } = useI18n();
  const key = pictureKey(hebrew);
  if (!key) return null;
  return (
    <DictionaryVisualCue
      visual={{ key, emoji: '', alt: NO_ALT }}
      locale={locale}
      className={`word-picture ${className}`.trim()}
      size="thumbnail"
      decorative
    />
  );
}

/** One painting behind a room's title. The parent carries the `room` class. */
export function RoomScene({ picture }: { picture: string }): React.JSX.Element {
  return (
    <span className="room__scene" aria-hidden="true">
      <img key={picture} src={paintedSource(picture, 'large')} alt="" width={720} height={540} decoding="async" draggable={false} />
    </span>
  );
}
