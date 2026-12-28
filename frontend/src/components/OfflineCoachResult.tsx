// Module: coach answers without cloud AI
// Purpose: Say honestly what fixed rules can check, and offer reviewed practice instead of invented analysis.

import { useI18n } from '../i18n';
import type { AIResponse, Locale } from '../types';
import { HebrewText } from './HebrewText';

export type ScenarioId = 'cafe' | 'market' | 'bus' | 'tech';

interface Turn {
  hebrew: string;
  sound: string;
  en: string;
  es: string;
}

const DIALOGUES: Record<ScenarioId, Turn[]> = {
  cafe: [
    { hebrew: 'שלום, מה תרצו להזמין?', sound: 'Shalom, ma tirtsu lehazmin?', en: 'Hello, what would you like to order?', es: 'Hola, ¿qué quieren pedir?' },
    { hebrew: 'אפשר קפה עם חלב, בבקשה?', sound: 'Efshar kafe im khalav, bevakasha?', en: 'Could I have a coffee with milk, please?', es: '¿Me da un café con leche, por favor?' },
    { hebrew: 'קטן או גדול?', sound: 'Katan o gadol?', en: 'Small or large?', es: '¿Pequeño o grande?' },
    { hebrew: 'גדול, תודה.', sound: 'Gadol, toda.', en: 'Large, thank you.', es: 'Grande, gracias.' },
  ],
  market: [
    { hebrew: 'כמה עולות העגבניות?', sound: 'Kama olot ha-agvaniyot?', en: 'How much are the tomatoes?', es: '¿Cuánto cuestan los tomates?' },
    { hebrew: 'שמונה שקלים לקילו.', sound: 'Shmona shkalim le-kilo.', en: 'Eight shekels a kilo.', es: 'Ocho séqueles el kilo.' },
    { hebrew: 'קילו אחד, בבקשה.', sound: 'Kilo ekhad, bevakasha.', en: 'One kilo, please.', es: 'Un kilo, por favor.' },
    { hebrew: 'בבקשה. עוד משהו?', sound: 'Bevakasha. Od mashehu?', en: 'Here you go. Anything else?', es: 'Aquí tiene. ¿Algo más?' },
    { hebrew: 'לא, תודה. זה הכול.', sound: 'Lo, toda. Ze ha-kol.', en: 'No, thank you. That is all.', es: 'No, gracias. Eso es todo.' },
  ],
  bus: [
    { hebrew: 'סליחה, האוטובוס הזה מגיע לתחנה המרכזית?', sound: 'Slikha, ha-otobus ha-ze magia la-takhana ha-merkazit?', en: 'Excuse me, does this bus go to the central station?', es: 'Disculpe, ¿este autobús llega a la estación central?' },
    { hebrew: 'כן, עוד שלוש תחנות.', sound: 'Ken, od shalosh takhanot.', en: 'Yes, three more stops.', es: 'Sí, quedan tres paradas.' },
    { hebrew: 'איפה צריך לרדת?', sound: 'Eifo tsarikh laredet?', en: 'Where do I need to get off?', es: '¿Dónde hay que bajarse?' },
    { hebrew: 'ליד השוק.', sound: 'Leyad ha-shuk.', en: 'Next to the market.', es: 'Al lado del mercado.' },
    { hebrew: 'תודה רבה!', sound: 'Toda raba!', en: 'Thank you very much!', es: '¡Muchas gracias!' },
  ],
  tech: [
    { hebrew: 'אפשר לדבר רגע?', sound: 'Efshar ledaber rega?', en: 'Can we talk for a moment?', es: '¿Podemos hablar un momento?' },
    { hebrew: 'כן, בטח. מה קרה?', sound: 'Ken, betakh. Ma kara?', en: 'Yes, sure. What happened?', es: 'Sí, claro. ¿Qué pasó?' },
    { hebrew: 'יש בעיה קטנה במחשב שלי.', sound: "Yesh be'aya ktana ba-makhshev sheli.", en: 'There is a small problem with my computer.', es: 'Hay un pequeño problema con mi ordenador.' },
    { hebrew: 'אין בעיה, נבדוק ביחד.', sound: "Ein be'aya, nivdok beyakhad.", en: 'No problem, we will check it together.', es: 'No hay problema, lo revisamos juntos.' },
    { hebrew: 'תודה רבה!', sound: 'Toda raba!', en: 'Thank you very much!', es: '¡Muchas gracias!' },
  ],
};

const COPY: Record<Locale, {
  noRule: string;
  noRuleBody: string;
  changed: string;
  words: string;
  steps: string[];
  dialogue: string;
}> = {
  en: {
    noRule: 'I cannot confirm this sentence',
    noRuleBody: 'Without cloud AI I only check a few fixed rules, and none of them applied here. That does not mean the sentence is correct. Tap a word to see its meaning.',
    changed: 'One of my fixed rules found something to change. The rest of the sentence was not checked.',
    words: 'Tap each word to open it in the dictionary, with its vowels, sound and meaning.',
    steps: ['Read it aloud twice, slowly.', 'Cover it and write it from memory.', 'Uncover it and compare letter by letter.', 'Change one word and say the new sentence.'],
    dialogue: 'Read both parts aloud. Then cover the translation and try again. Tap any word to look it up.',
  },
  es: {
    noRule: 'No puedo confirmar esta frase',
    noRuleBody: 'Sin IA en la nube solo reviso unas pocas reglas fijas y aquí no saltó ninguna. Eso no significa que la frase esté bien. Toca una palabra para ver su significado.',
    changed: 'Una de mis reglas fijas encontró algo que cambiar. El resto de la frase no está revisado.',
    words: 'Toca cada palabra para abrirla en el diccionario, con sus vocales, su sonido y su significado.',
    steps: ['Léela en voz alta dos veces, despacio.', 'Tápala y escríbela de memoria.', 'Destápala y compara letra por letra.', 'Cambia una palabra y di la frase nueva.'],
    dialogue: 'Lee las dos partes en voz alta. Después tapa la traducción y repite. Toca cualquier palabra para buscarla.',
  },
  he: {
    noRule: 'אי אפשר לאשר את המשפט הזה',
    noRuleBody: 'בלי בינה מלאכותית בענן נבדקים רק כמה כללים קבועים, ואף אחד מהם לא התאים כאן. זה לא אומר שהמשפט נכון. לחיצה על מילה מציגה את המשמעות שלה.',
    changed: 'אחד הכללים הקבועים מצא משהו לשנות. שאר המשפט לא נבדק.',
    words: 'לחיצה על כל מילה פותחת אותה במילון, עם הניקוד, הצליל והמשמעות.',
    steps: ['לקרוא בקול פעמיים, לאט.', 'לכסות את המשפט ולכתוב אותו מהזיכרון.', 'לגלות אותו ולהשוות אות אחר אות.', 'להחליף מילה אחת ולומר את המשפט החדש.'],
    dialogue: 'לקרוא את שני הצדדים בקול. אחר כך לכסות את התרגום ולנסות שוב. לחיצה על מילה פותחת אותה במילון.',
  },
};

export function OfflineCoachResult({ result, text, scenario, onWordClick }: {
  result: AIResponse;
  text: string;
  scenario: ScenarioId;
  onWordClick: (word: string) => void;
}): React.JSX.Element {
  const { locale } = useI18n();
  const copy = COPY[locale];
  if (result.task === 'dialogue') {
    return (
      <>
        <p>{copy.dialogue}</p>
        <ol className="coach-dialogue">
          {DIALOGUES[scenario].map((turn, index) => (
            <li key={turn.hebrew} className={index % 2 ? 'is-reply' : ''}>
              <HebrewText text={turn.hebrew} onWordClick={onWordClick} as="p" />
              <small lang="he-Latn" dir="ltr">{turn.sound}</small>
              {locale !== 'he' && <span>{turn[locale]}</span>}
            </li>
          ))}
        </ol>
      </>
    );
  }
  const data = result.data as Record<string, unknown>;
  const mistakes = Array.isArray(data.mistakes) ? data.mistakes as Record<string, string>[] : [];
  const shown = result.task === 'correct' && mistakes.length ? String(data.corrected ?? text) : text;
  return (
    <>
      <HebrewText text={shown} onWordClick={onWordClick} className="coach-prominent" as="p" />
      {result.task === 'correct' && (mistakes.length
        ? <p>{copy.changed}</p>
        : <><h4>{copy.noRule}</h4><p>{copy.noRuleBody}</p></>)}
      {result.task === 'analyze' && <p>{copy.words}</p>}
      {result.task === 'exercises' && <ol className="coach-steps">{copy.steps.map((step) => <li key={step}>{step}</li>)}</ol>}
    </>
  );
}
