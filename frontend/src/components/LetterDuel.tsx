// Module: look-alike letter duel
// Purpose: Tell similar Hebrew shapes apart, bringing back the pairs the learner mixes up.

import { useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import type { AlphabetUnit, Locale } from '../types';
import { Icon } from './Icon';
import './letter-duel.css';

/** Correct answers that close a round. There is no clock and nothing to lose. */
export const DUEL_LENGTH = 8;

const copy = {
  en: {
    title: 'Look-alike letters',
    intro: 'Eight quick pairs. No clock, and the ones you mix up come back.',
    start: 'Start the duel',
    find: 'Which one is {name}?',
    hear: 'Hear the letter',
    right: 'Yes, that is {name}.',
    wrong: 'That one is {picked}. {name} looks like this:',
    next: 'Next pair',
    done: 'Duel complete',
    doneDetail: '{first} of {total} on the first try.',
    revisit: 'Worth another look:',
    again: 'Play again',
    warmUp: 'A warm-up: it does not change your saved progress.',
    score: '{done} of {total}',
  },
  es: {
    title: 'Letras que se parecen',
    intro: 'Ocho parejas rápidas. Sin reloj, y las que confundas vuelven.',
    start: 'Empezar el duelo',
    find: '¿Cuál es {name}?',
    hear: 'Escuchar la letra',
    right: 'Sí, esa es {name}.',
    wrong: 'Esa es {picked}. {name} es así:',
    next: 'Siguiente pareja',
    done: 'Duelo completado',
    doneDetail: '{first} de {total} a la primera.',
    revisit: 'Para mirar otra vez:',
    again: 'Jugar otra vez',
    warmUp: 'Es un calentamiento: no cambia tu progreso guardado.',
    score: '{done} de {total}',
  },
  he: {
    title: 'אותיות דומות',
    intro: 'שמונה זוגות קצרים. בלי שעון, ומה שמתבלבל חוזר.',
    start: 'התחלת הדו־קרב',
    find: 'איזו מהן היא {name}?',
    hear: 'השמעת האות',
    right: 'כן, זו {name}.',
    wrong: 'זו {picked}. כך נראית {name}:',
    next: 'הזוג הבא',
    done: 'הדו־קרב הושלם',
    doneDetail: '{first} מתוך {total} בניסיון הראשון.',
    revisit: 'כדאי להסתכל שוב:',
    again: 'משחק נוסף',
    warmUp: 'זה חימום: ההתקדמות השמורה לא משתנה.',
    score: '{done} מתוך {total}',
  },
} satisfies Record<Locale, Record<string, string>>;

export interface DuelPair {
  target: AlphabetUnit;
  rival: AlphabetUnit;
}

/** Each unordered pair of similar shapes once, starting with the letter on screen. */
export function duelPairs(units: AlphabetUnit[], selectedKey: string): DuelPair[] {
  const byKey = new Map(units.map((unit) => [unit.key, unit]));
  const seen = new Set<string>();
  const pairs: DuelPair[] = [];
  units.forEach((target) => target.visual_confusions.forEach((key) => {
    const rival = byKey.get(key);
    const id = [target.key, key].sort().join('|');
    if (!rival || seen.has(id)) return;
    seen.add(id);
    pairs.push({ target, rival });
  }));
  const near = (pair: DuelPair): boolean => pair.target.key === selectedKey || pair.rival.key === selectedKey;
  return [...pairs.filter(near), ...pairs.filter((pair) => !near(pair))];
}

function shuffled<Item>(items: Item[]): Item[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

interface Turn {
  target: AlphabetUnit;
  options: AlphabetUnit[];
  retry: boolean;
}

function toTurn({ target, rival }: DuelPair): Turn {
  const [asked, other] = shuffled([target, rival]) as [AlphabetUnit, AlphabetUnit];
  return { target: asked, options: shuffled([asked, other]), retry: false };
}

export function LetterDuel({
  units,
  selectedKey,
  onSpeak,
}: {
  units: AlphabetUnit[];
  selectedKey: string;
  onSpeak: (text: string) => void;
}): React.JSX.Element | null {
  const { locale } = useI18n();
  const strings = copy[locale];
  const pairs = useMemo(() => duelPairs(units, selectedKey), [units, selectedKey]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [position, setPosition] = useState(0);
  const [picked, setPicked] = useState<AlphabetUnit | null>(null);
  const [missed, setMissed] = useState<Turn[]>([]);
  const [solved, setSolved] = useState(0);

  if (pairs.length === 0) return null;

  const total = Math.min(DUEL_LENGTH, pairs.length);
  const nameOf = (unit: AlphabetUnit): string => unit.name[locale] || unit.name.en;
  const fill = (text: string, values: Record<string, string>): string => (
    text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match)
  );
  const start = (): void => {
    // The letter on screen opens the round; the rest changes every time.
    const near = pairs.filter((pair) => pair.target.key === selectedKey || pair.rival.key === selectedKey);
    const rest = pairs.filter((pair) => !near.includes(pair));
    setTurns([...near, ...shuffled(rest)].slice(0, total).map(toTurn));
    setPosition(0);
    setPicked(null);
    setMissed([]);
    setSolved(0);
  };
  const turn = turns[position];
  const finished = turns.length > 0 && !turn;
  const answer = (unit: AlphabetUnit): void => {
    if (!turn || picked) return;
    setPicked(unit);
    if (unit.key === turn.target.key) {
      setSolved((value) => value + 1);
      return;
    }
    if (!turn.retry) setMissed((current) => [...current, turn]);
    setTurns((current) => [...current, { ...turn, options: shuffled(turn.options), retry: true }]);
  };

  return (
    <section className="letter-duel card" aria-labelledby="letter-duel-title">
      <header>
        <div>
          <h3 id="letter-duel-title">{strings.title}</h3>
          <p>{strings.intro}</p>
        </div>
        {turn && <span className="letter-duel__score">{fill(strings.score, { done: String(solved), total: String(total) })}</span>}
      </header>

      {!turn && !finished && (
        <button type="button" className="primary-button" onClick={start}>
          <Icon name="play" size={18} /> {strings.start}
        </button>
      )}

      {turn && (
        <div className="letter-duel__turn">
          <p className="letter-duel__question">
            <strong>{fill(strings.find, { name: nameOf(turn.target) })}</strong>
            <button
              type="button"
              className="round-action"
              aria-label={strings.hear}
              onClick={() => onSpeak(turn.target.tts_text || turn.target.name_niqqud)}
            >
              <Icon name="volume" size={20} />
            </button>
          </p>
          <div className="letter-duel__options" dir="rtl">
            {turn.options.map((unit) => {
              const correct = unit.key === turn.target.key;
              return (
                <button
                  key={unit.key}
                  type="button"
                  className={picked ? (correct ? 'is-right' : unit === picked ? 'is-wrong' : '') : ''}
                  aria-disabled={Boolean(picked)}
                  onClick={() => answer(unit)}
                >
                  <b lang="he">{unit.letter}</b>
                  {picked && <small dir="auto">{nameOf(unit)}</small>}
                </button>
              );
            })}
          </div>
          <div className="letter-duel__feedback" role="status">
            {picked && (picked.key === turn.target.key
              ? <p><Icon name="check" size={17} /> {fill(strings.right, { name: nameOf(turn.target) })}</p>
              : (
                <p>
                  {fill(strings.wrong, { picked: nameOf(picked), name: nameOf(turn.target) })}{' '}
                  <b lang="he">{turn.target.letter}</b>
                </p>
              ))}
          </div>
          {picked && (
            <button
              type="button"
              className="primary-button"
              onClick={() => { setPosition((value) => value + 1); setPicked(null); }}
            >
              {strings.next}
            </button>
          )}
        </div>
      )}

      {finished && (
        <div className="letter-duel__done" role="status">
          <p><strong>{strings.done}.</strong> {fill(strings.doneDetail, { first: String(total - missed.length), total: String(total) })}</p>
          {missed.length > 0 && (
            <p>
              {strings.revisit}{' '}
              {missed.map((item) => (
                <bdi key={item.options.map((unit) => unit.key).join('|')} lang="he" className="letter-duel__pair">
                  {item.options.map((unit) => unit.letter).join(' · ')}
                </bdi>
              ))}
            </p>
          )}
          <button type="button" className="secondary-button" onClick={start}>
            <Icon name="play" size={17} /> {strings.again}
          </button>
        </div>
      )}
      <small>{strings.warmUp}</small>
    </section>
  );
}
