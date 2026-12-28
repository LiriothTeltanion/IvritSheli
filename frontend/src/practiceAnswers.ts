// Module: answer checking for written practice
// Purpose: Accept every honest way to write a reviewed meaning or Hebrew word.

import type { PracticeConcept } from './types';

const NIQQUD = /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/g;
const ARTICLES = /^(?:the|an?|to|el|la|los|las|un|una)\s+/;

/** Remove vowel points and keep Hebrew punctuation such as the maqaf. */
export function stripNiqqud(text: string): string {
  return text.normalize('NFD').replace(NIQQUD, '').normalize('NFC');
}

/** Lower-case, accent-free, punctuation-free text for comparing two answers. */
export function normalizeAnswer(value: string): string {
  return value
    .toLocaleLowerCase()
    .normalize('NFKD')
    .replace(NIQQUD, '')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[\u05BE\-–—]/g, ' ')
    .replace(/[\p{P}\p{S}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Other everyday translations of a word, which are just as right as the one the dictionary shows. */
const ALSO_RIGHT: Record<string, string> = {
  שלום: 'hi; peace; buenas; paz', תודה: 'thanks; muchas gracias', בבקשה: 'you are welcome; here you go; de nada',
  סליחה: 'sorry; perdón; perdona; lo siento; disculpa', להתראות: 'bye; see you; hasta luego; chao; nos vemos',
  'בוקר טוב': 'buen día', 'ערב טוב': 'buenas noches', 'מה נשמע': 'what is up; how are you; ¿cómo estás?; ¿qué pasa?',
  'נעים מאוד': 'encantado; encantada; un placer', אמא: 'mom; mum; mamá', אבא: 'dad; papá', סבתא: 'grandma; yaya', סבא: 'grandpa',
  בית: 'home; hogar', חדר: 'cuarto', רכבת: 'ferrocarril', תחנה: 'stop; parada', כרטיס: 'card; boleto; tarjeta; entrada; pasaje',
  חנות: 'shop; negocio', זול: 'económico', רופא: 'doctor; physician', תרופה: 'medication; medicamento; remedio',
  חולה: 'ill', בריא: 'sano', ילד: 'child; kid; niño', ילדה: 'nena', שירותים: 'toilet; restroom; servicios; aseo',
  מקרר: 'fridge; nevera; frigorífico; heladera', טעים: 'delicious; rico; delicioso; sabrosa', אופניים: 'bike; bici',
  רכב: 'car; coche; carro; auto', נהג: 'chofer; chófer', קבלה: 'recepción; reception', תור: 'queue; line; turn; turno; cola; fila',
  חם: 'warm; calor; cálido', 'מזג אוויר': 'tiempo', ציפור: 'ave', נחל: 'río; creek',
  יער: 'woods', ללכת: 'andar', להבין: 'comprender', לענות: 'to reply; contestar', לשלוח: 'mandar', לחזור: 'to come back; regresar',
  משימה: 'mission; misión', צוות: 'crew', מנהל: 'boss; director; jefe', 'דואר אלקטרוני': 'e-mail; correo; mail',
  משכורת: 'wage; sueldo', דירה: 'flat; piso; departamento', 'שכר דירה': 'renta', תיקון: 'arreglo', שכונה: 'vecindario',
  קומה: 'level', מעלית: 'lift; elevador', 'תודה רבה': 'many thanks', 'אין בעיה': 'sin problema', אולי: 'perhaps; quizás; a lo mejor',
  בטן: 'tummy; panza; estómago', שיער: 'cabello', מכנסיים: 'pantalón', נעליים: 'calzado', כובע: 'cap; gorra', גרביים: 'medias',
  חצאית: 'pollera', סוודר: 'chompa; buzo; pulóver', משקפיים: 'anteojos; lentes', כועס: 'mad; enojado', מפחד: 'scared',
  סגול: 'violeta', ורוד: 'rosado', חום: 'café', תפוז: 'naranja', בננה: 'cambur; guineo',
  עגבנייה: 'jitomate',
};

/** Every acceptable reading of a gloss such as "hot; (weather) warm" or "hello / peace". */
export function meaningVariants(gloss: string): string[] {
  const parts = [gloss, ...gloss.split(/[;/]/)];
  const variants = parts.flatMap((part) => {
    const whole = normalizeAnswer(part);
    const withoutNote = normalizeAnswer(part.replace(/\([^)]*\)/g, ' '));
    return [whole, withoutNote].flatMap((text) => [text, text.replace(ARTICLES, '')]);
  });
  return [...new Set(variants.filter(Boolean))];
}

export function meaningMatches(answer: string, concept: PracticeConcept): boolean {
  const typed = normalizeAnswer(answer);
  if (!typed) return false;
  const accepted = [concept.translation_en, concept.translation_es, ALSO_RIGHT[stripNiqqud(concept.hebrew_text).trim()]]
    .filter((gloss): gloss is string => Boolean(gloss))
    .flatMap(meaningVariants);
  return accepted.includes(typed) || accepted.includes(typed.replace(ARTICLES, ''));
}

export function hebrewMatches(answer: string, concept: PracticeConcept): boolean {
  const typed = normalizeAnswer(answer);
  return Boolean(typed) && [concept.hebrew_text, concept.hebrew_with_niqqud]
    .some((word) => Boolean(word) && normalizeAnswer(word!) === typed);
}

export interface LetterMark {
  letter: string;
  right: boolean;
}

/** Mark which typed letters belong, using the longest run of letters shared in order. */
export function compareLetters(answer: string, word: string): LetterMark[] {
  const typed = [...normalizeAnswer(answer)];
  const target = [...normalizeAnswer(word)];
  const shared = Array.from({ length: typed.length + 1 }, () => new Array<number>(target.length + 1).fill(0));
  for (let i = typed.length - 1; i >= 0; i -= 1) {
    for (let j = target.length - 1; j >= 0; j -= 1) {
      shared[i]![j] = typed[i] === target[j]
        ? shared[i + 1]![j + 1]! + 1
        : Math.max(shared[i + 1]![j]!, shared[i]![j + 1]!);
    }
  }
  const marks: LetterMark[] = [];
  let j = 0;
  while (marks.length < typed.length) {
    const i = marks.length;
    if (j < target.length && typed[i] === target[j]) {
      marks.push({ letter: typed[i]!, right: true });
      j += 1;
    } else if (j >= target.length || shared[i + 1]![j]! >= shared[i]![j + 1]!) {
      marks.push({ letter: typed[i]!, right: false });
    } else {
      j += 1;
    }
  }
  return marks;
}

export interface ClozeSentence {
  before: string;
  after: string;
}

/**
 * Split a reviewed sentence around its word, keeping the vowel points of the rest.
 * Attached prefixes (ו, ה, ב, כ, ל, מ, ש) stay visible. Returns null when the sentence uses
 * another form of the word, so the learner is never asked for a spelling that was not taught.
 */
export function clozeSentence(sentence: string, word: string): ClozeSentence | null {
  const letters: string[] = [];
  const positions: number[] = [];
  [...sentence.matchAll(/[\s\S]/g)].forEach((match) => {
    if (match[0].search(NIQQUD) === -1) {
      letters.push(match[0]);
      positions.push(match.index);
    }
  });
  const target = word.replace(NIQQUD, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const found = new RegExp(`(^|[^א-ת])([והבכלמש]{0,2})(${target})(?![א-ת])`).exec(letters.join(''));
  if (!found) return null;
  const start = found.index + found[1]!.length + found[2]!.length;
  const end = start + found[3]!.length;
  return {
    before: sentence.slice(0, positions[start]),
    after: sentence.slice(positions[end] ?? sentence.length),
  };
}
