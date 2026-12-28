// Module: daily goals copy
// Purpose: Words for the three goals of the day, and small things to try with Hebrew away from the screen.
// Notes: An idea names the painting that shows it. Ideas are plain suggestions: nothing is measured or sent.

import type { DailyTask, Locale } from './types';

interface DailyGoalsCopy {
  eyebrow: string; title: string; done: string; progress: (done: number, target: number) => string;
  bonus: (xp: number) => string; earned: (xp: number) => string;
  tasks: Record<DailyTask['key'], (target: number) => string>;
  start: string; speak: string;
  chestWaiting: (xp: number) => string; chestOpen: (xp: number) => string; bigChestIn: (left: number) => string; bigChestToday: string; gems: (filled: number, total: number) => string;
  ideaEyebrow: string; another: string; openWord: string;
}

const COPY: Record<Locale, DailyGoalsCopy> = {
  en: {
    eyebrow: 'Today', title: 'Your goals for today', done: 'Done', progress: (done, target) => `${done} of ${target}`,
    bonus: (xp) => `+${xp} XP when all three are done`, earned: (xp) => `All three done: +${xp} XP`,
    tasks: {
      answers: (target) => `Answer ${target} exercises`, words: (target) => `Get ${target} different words right`,
      speaking: (target) => target === 1 ? 'Say or write one word from memory' : `Say or write ${target} words`, production: (target) => target === 1 ? 'Build a sentence' : `Build ${target} sentences`,
    },
    chestWaiting: (xp) => `Finish the three goals to open it: +${xp} XP`, chestOpen: (xp) => `Open! +${xp} XP`, bigChestToday: 'This is the big chest.',
    bigChestIn: (left) => left === 1 ? 'The big chest is next.' : `The big chest is ${left} chests away. A rest day never sets you back.`, gems: (filled, total) => `${filled} of ${total} gems`,
    start: 'Practise', speak: 'Speak', ideaEyebrow: 'Try it in real life', another: 'Another idea', openWord: 'See the word',
  },
  es: {
    eyebrow: 'Hoy', title: 'Tus objetivos de hoy', done: 'Hecho', progress: (done, target) => `${done} de ${target}`,
    bonus: (xp) => `+${xp} XP al completar los tres`, earned: (xp) => `Los tres hechos: +${xp} XP`,
    tasks: {
      answers: (target) => `Responde ${target} ejercicios`, words: (target) => `Acierta ${target} palabras distintas`,
      speaking: (target) => target === 1 ? 'Di o escribe una palabra de memoria' : `Di o escribe ${target} palabras`, production: (target) => target === 1 ? 'Forma una frase' : `Forma ${target} frases`,
    },
    chestWaiting: (xp) => `Completa los tres objetivos y ábrelo: +${xp} XP`, chestOpen: (xp) => `¡Abierto! +${xp} XP`, bigChestToday: 'Este es el cofre grande.',
    bigChestIn: (left) => left === 1 ? 'El siguiente es el cofre grande.' : `Faltan ${left} cofres para el grande. Descansar un día no te hace retroceder.`, gems: (filled, total) => `${filled} de ${total} gemas`,
    start: 'Practicar', speak: 'Hablar', ideaEyebrow: 'Pruébalo en la vida real', another: 'Otra idea', openWord: 'Ver la palabra',
  },
  he: {
    eyebrow: 'היום', title: 'היעדים שלך להיום', done: 'בוצע', progress: (done, target) => `${done} מתוך ${target}`,
    bonus: (xp) => `+${xp} XP כששלושת היעדים מושלמים`, earned: (xp) => `שלושת היעדים הושלמו: +${xp} XP`,
    tasks: {
      answers: (target) => `לענות על ${target} תרגילים`, words: (target) => `לענות נכון על ${target} מילים שונות`,
      speaking: (target) => target === 1 ? 'לומר או לכתוב מילה אחת מהזיכרון' : `לומר או לכתוב ${target} מילים`, production: (target) => target === 1 ? 'לבנות משפט' : `לבנות ${target} משפטים`,
    },
    chestWaiting: (xp) => `שלושת היעדים פותחים את התיבה: +${xp} XP`, chestOpen: (xp) => `נפתחה! +${xp} XP`, bigChestToday: 'זאת התיבה הגדולה.',
    bigChestIn: (left) => left === 1 ? 'הבאה בתור היא התיבה הגדולה.' : `עוד ${left} תיבות עד התיבה הגדולה. יום מנוחה לא מחזיר אחורה.`, gems: (filled, total) => `${filled} מתוך ${total} אבני חן`,
    start: 'לתרגול', speak: 'לדבר', ideaEyebrow: 'לנסות בחיים האמיתיים', another: 'רעיון אחר', openWord: 'לראות את המילה',
  },
};

export function dailyGoalsCopy(locale: Locale): DailyGoalsCopy {
  return COPY[locale];
}

export interface StudyIdea { picture: string; word: string; text: Record<Locale, string> }

export const STUDY_IDEAS: readonly StudyIdea[] = [
  { picture: 'home.kitchen', word: 'מטבח', text: { en: 'Name five things in your kitchen in Hebrew while the kettle boils.', es: 'Nombra en hebreo cinco cosas de tu cocina mientras hierve el agua.', he: 'לומר בעברית חמישה דברים במטבח בזמן שהמים רותחים.' } },
  { picture: 'greetings.good_morning', word: 'בוקר טוב', text: { en: 'Greet the first person you meet today in Hebrew.', es: 'Saluda en hebreo a la primera persona que veas hoy.', he: 'לברך בעברית את האדם הראשון שפוגשים היום.' } },
  { picture: 'transport.bus', word: 'אוטובוס', text: { en: 'Read three signs out loud on your next trip.', es: 'Lee tres carteles en voz alta en tu próximo trayecto.', he: 'לקרוא בקול שלושה שלטים בנסיעה הבאה.' } },
  { picture: 'shopping.how_much', word: 'כמה זה עולה', text: { en: 'Ask one price in Hebrew, even if you already see it.', es: 'Pregunta un precio en hebreo, aunque ya lo veas escrito.', he: 'לשאול מחיר אחד בעברית, גם אם הוא כבר כתוב.' } },
  { picture: 'time.hour', word: 'שעה', text: { en: 'Set your phone clock aside and say the time in Hebrew three times today.', es: 'Di la hora en hebreo tres veces a lo largo del día.', he: 'לומר את השעה בעברית שלוש פעמים במהלך היום.' } },
  { picture: 'family.family', word: 'משפחה', text: { en: 'Describe your family in four short sentences.', es: 'Describe a tu familia en cuatro frases cortas.', he: 'לתאר את המשפחה בארבעה משפטים קצרים.' } },
  { picture: 'weather.sky', word: 'שמיים', text: { en: 'Look out of the window and say what the weather is like.', es: 'Mira por la ventana y di qué tiempo hace.', he: 'להסתכל מהחלון ולומר מה מזג האוויר.' } },
  { picture: 'food.coffee', word: 'קפה', text: { en: 'Order your coffee or tea in Hebrew, or rehearse it at home.', es: 'Pide tu café o tu té en hebreo, o ensáyalo en casa.', he: 'להזמין קפה או תה בעברית, או להתאמן על זה בבית.' } },
  { picture: 'actions.write', word: 'לכתוב', text: { en: 'Write three words from today by hand, without looking.', es: 'Escribe a mano tres palabras de hoy sin mirar.', he: 'לכתוב ביד שלוש מילים מהיום בלי להסתכל.' } },
  { picture: 'numbers.number', word: 'מספר', text: { en: 'Say your phone number in Hebrew, digit by digit.', es: 'Di tu número de teléfono en hebreo, cifra a cifra.', he: 'לומר את מספר הטלפון בעברית, ספרה אחר ספרה.' } },
  { picture: 'actions.listen', word: 'להקשיב', text: { en: 'Play a Hebrew song and catch two words you know.', es: 'Pon una canción en hebreo y caza dos palabras que conozcas.', he: 'להשמיע שיר בעברית ולתפוס שתי מילים מוכרות.' } },
  { picture: 'nature.garden', word: 'גינה', text: { en: 'On a short walk, name the colours and plants you can.', es: 'En un paseo corto, nombra las plantas y colores que sepas.', he: 'בהליכה קצרה, לומר שמות של צמחים וצבעים שמכירים.' } },
  { picture: 'communication.send', word: 'לשלוח', text: { en: 'Send someone you trust one short message in Hebrew.', es: 'Manda un mensaje corto en hebreo a alguien de confianza.', he: 'לשלוח הודעה קצרה בעברית למישהו קרוב.' } },
  { picture: 'time.evening', word: 'ערב', text: { en: 'Before bed, say one good thing about your day in Hebrew.', es: 'Antes de dormir, di en hebreo algo bueno de tu día.', he: 'לפני השינה, לומר בעברית דבר טוב אחד מהיום.' } },
];
