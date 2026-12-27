// Module: curriculum path
// Purpose: Show the honest A0-A2 journey and clearly separated B1/B2 laboratory.

import { useEffect, useState } from 'react';
import { api } from '../api';
import { useI18n } from '../i18n';
import type { CurriculumPath as CurriculumPathData, Locale } from '../types';
import { paintedSource } from '../visuals/paintedWords';
import { Icon } from './Icon';
import './curriculum-path.css';

const copy = {
  en: {
    eyebrow: 'Your learning journey',
    title: 'A clear path, one useful step at a time',
    description: 'A0–A2 is the structured course. B1/B2 is an expanding laboratory, not a complete advanced-course claim.',
    loading: 'Loading your path…',
    unavailable: 'Your learning path is unavailable right now.',
    retry: 'Try again',
    start: 'Start today’s practice',
    structured: 'Structured',
    laboratory: 'Laboratory',
    attempts: 'meaningful attempts',
    letters: 'letter shapes practised',
    locked: 'Build the previous level first',
    not_started: 'Not started',
    in_progress: 'In progress',
    completed: 'Completed',
    alphabet: 'Sound-first Hebrew reading track',
    alphabetDetail: 'Meet the 22 base letters by sound before adding more reading support.',
    openAlphabet: 'Open Alphabet Studio',
    personal: 'personal words available',
  },
  es: {
    eyebrow: 'Tu recorrido de aprendizaje',
    title: 'Un camino claro, un paso útil a la vez',
    description: 'A0–A2 es el curso estructurado. B1/B2 es un laboratorio en expansión, no la promesa de un curso avanzado completo.',
    loading: 'Cargando tu camino…',
    unavailable: 'Tu camino de aprendizaje no está disponible ahora.',
    retry: 'Reintentar',
    start: 'Empezar la práctica de hoy',
    structured: 'Estructurado',
    laboratory: 'Laboratorio',
    attempts: 'intentos significativos',
    letters: 'formas de letra practicadas',
    locked: 'Primero avanza en el nivel anterior',
    not_started: 'Sin comenzar',
    in_progress: 'En progreso',
    completed: 'Completado',
    alphabet: 'Ruta de lectura: primero el sonido',
    alphabetDetail: 'Conoce las 22 letras base por su sonido antes de añadir más apoyo de lectura.',
    openAlphabet: 'Abrir el estudio del alfabeto',
    personal: 'palabras personales disponibles',
  },
  he: {
    eyebrow: 'מסלול הלמידה שלך',
    title: 'מסלול ברור, צעד שימושי אחד בכל פעם',
    description: 'A0–A2 הוא הקורס המובנה. B1/B2 הוא מעבדה מתפתחת, לא הבטחה לקורס מתקדם מלא.',
    loading: 'טוענים את המסלול…',
    unavailable: 'מסלול הלמידה אינו זמין כרגע.',
    retry: 'ניסיון נוסף',
    start: 'התחלת התרגול של היום',
    structured: 'מובנה',
    laboratory: 'מעבדה',
    attempts: 'ניסיונות משמעותיים',
    letters: 'צורות אות שתורגלו',
    locked: 'קודם מתקדמים ברמה הקודמת',
    not_started: 'טרם התחיל',
    in_progress: 'בתהליך',
    completed: 'הושלם',
    alphabet: 'מסלול קריאה שמתחיל בצליל',
    alphabetDetail: 'מכירים את 22 אותיות הבסיס דרך הצליל לפני שמוסיפים תמיכות קריאה.',
    openAlphabet: 'פתיחת סטודיו האלפבית',
    personal: 'מילים אישיות זמינות',
  },
} satisfies Record<Locale, Record<string, string>>;

const LESSON_COVERS: Record<string, string> = {
  'a0.sounds': 'actions.write', 'a0.greetings': 'greetings.hello', 'a0.survival': 'food.water',
  'a0.first_sentences': 'greetings.nice_to_meet_you', 'a1.daily_life': 'home.kitchen', 'a1.questions': 'communication.ask',
  'a1.people_places': 'places.tel_aviv', 'a1.agreement': 'family.family', 'a2.common_verbs': 'actions.go',
  'a2.time_tense': 'time.hour', 'a2.independence': 'housing.apartment', 'a2.conversation': 'communication.explain',
  'b1.work_laboratory': 'work.team', 'b1.services_laboratory': 'services.post_office',
  'b2.register_laboratory': 'register.opinion', 'b2.personal_laboratory': 'places.jerusalem',
};

/** The two letters whose sound needs words; every other sound is a letter that reads the same in each language. */
const SOUND_NOTES: Record<string, Record<Locale, string>> = {
  'silent / glottal carrier': { en: 'silent / carries a vowel', es: 'muda / lleva la vocal', he: 'שקטה / נושאת תנועה' },
  'pharyngeal / silent': { en: 'from the throat / silent', es: 'gutural / muda', he: 'גרונית / שקטה' },
};

export function CurriculumPath({
  onStartPractice,
  onOpenAlphabet,
}: {
  onStartPractice: () => void;
  onOpenAlphabet: () => void;
}): React.JSX.Element {
  const { errorText, locale } = useI18n();
  const strings = copy[locale];
  const [path, setPath] = useState<CurriculumPathData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (): Promise<void> => {
    setLoading(true);
    setError('');
    try {
      setPath(await api.curriculumPath());
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (loading) {
    return <section className="curriculum-path card" aria-busy="true"><span className="spinner" /> {strings.loading}</section>;
  }

  if (!path) {
    return (
      <section className="curriculum-path card" role="alert">
        <p>{error || strings.unavailable}</p>
        <button type="button" className="primary-button" onClick={() => { void load(); }}>{strings.retry}</button>
      </section>
    );
  }

  const letterNames = new Map((path.reading_track.units ?? []).map((unit) => [unit.letter, unit.name[locale]]));

  return (
    <section className="curriculum-path" aria-labelledby="curriculum-path-title">
      <header className="curriculum-path__hero card">
        <div>
          <span className="eyebrow"><Icon name="target" size={16} /> {strings.eyebrow}</span>
          <h2 id="curriculum-path-title">{strings.title}</h2>
          <p>{strings.description}</p>
          <span className="curriculum-path__personal">
            {path.coverage.available_personal_concepts} {strings.personal}
          </span>
        </div>
        <button type="button" className="primary-button primary-button--large" onClick={onStartPractice}>
          <Icon name="play" size={18} /> {strings.start}
        </button>
      </header>

      <ol className="curriculum-path__lessons">
        {path.lessons.map((lesson, index) => {
          const target = lesson.progress.unit_target ?? lesson.concept_target;
          const progress = target > 0
            ? Math.min(100, Math.round((lesson.progress.meaningful_attempts / target) * 100))
            : 0;
          return (
            <li
              key={lesson.key}
              className={`curriculum-lesson card is-${lesson.progress.status} ${lesson.unlocked ? '' : 'is-locked'}`.trim()}
            >
              <span className="curriculum-lesson__cover" aria-hidden="true">
                <img src={paintedSource(LESSON_COVERS[lesson.key] ?? 'communication.understand', 'small')} alt="" width={264} height={198} loading="lazy" decoding="async" />
                <b>{index + 1}</b>
              </span>
              <div className="curriculum-lesson__copy">
                <span>
                  <b>{lesson.band}</b>
                  <small>{lesson.coverage === 'structured' ? strings.structured : strings.laboratory}</small>
                </span>
                <h3>{lesson.title[locale]}</h3>
                <p>
                  {lesson.unlocked
                    ? `${Math.min(lesson.progress.meaningful_attempts, target)}/${target} ${lesson.progress.unit_target ? strings.letters : strings.attempts}`
                    : strings.locked}
                </p>
                <div
                  className="curriculum-lesson__progress"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  aria-label={`${lesson.title[locale]}: ${progress}%`}
                >
                  <i style={{ width: `${progress}%` }} />
                </div>
              </div>
              <span className="curriculum-lesson__status">
                {strings[lesson.progress.status]}
              </span>
            </li>
          );
        })}
      </ol>

      <details className="curriculum-reading card">
        <summary>
          <span aria-hidden="true">א</span>
          <div><strong>{strings.alphabet}</strong><small>{strings.alphabetDetail}</small></div>
          <Icon name="chevron" size={18} />
        </summary>
        <div className="curriculum-reading__action">
          <button type="button" className="secondary-button" onClick={onOpenAlphabet}>
            <Icon name="language" size={17} /> {strings.openAlphabet}
          </button>
        </div>
        <ol>
          {path.reading_track.entries.map((entry) => (
            <li key={entry.letter}>
              <strong lang="he" dir="rtl">{entry.letter}</strong>
              <span>{letterNames.get(entry.letter.charAt(0)) ?? entry.name}</span>
              <small>{SOUND_NOTES[entry.sound]?.[locale] ?? entry.sound}</small>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
