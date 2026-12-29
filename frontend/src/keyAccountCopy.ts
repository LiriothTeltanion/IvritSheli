// Module: learner profile account copy
// Purpose: Every sentence a learner reads while making, opening or recovering a profile without Google.
// Author: Kevin "Lirioth" Cusnir
// Notes: Loaded with the dialog, so the front door does not pay for it.

import type { Locale } from './types';

export interface KeyAccountCopy {
  createTitle: string;
  createHint: string;
  nameLabel: string;
  avatarLabel: string;
  avatarChange: string;
  avatarDone: string;
  pinLabel: string;
  pinHint: string;
  pinWrongShape: string;
  create: string;
  loginTitle: string;
  loginHint: string;
  keyLabel: string;
  remember: string;
  open: string;
  pinTitle: (name: string) => string;
  pinEnter: string;
  pinWrong: (left: number) => string;
  pinWait: (seconds: number) => string;
  pinForgot: string;
  keyGone: string;
  full: (most: number) => string;
  working: string;
  close: string;
  readyTitle: (name: string) => string;
  readyHint: string;
  newKeyTitle: string;
  onceWarning: string;
  notKept: string;
  copy: string;
  copied: string;
  download: string;
  start: string;
  done: string;
  fileText: (key: string) => string;
  settingsTitle: string;
  settingsHelp: string;
  makeNewKey: string;
  pinOn: string;
  pinOff: string;
  pinCurrent: string;
  pinNew: string;
  pinSave: string;
  pinRemove: string;
  pinSaved: string;
  pinRemoved: string;
  pinNeedsKey: string;
}

const COPY: Record<Locale, KeyAccountCopy> = {
  en: {
    createTitle: 'Create your profile',
    createHint: 'No email and no Google. Your words, streak and prizes are saved in your own account.',
    nameLabel: 'Your name',
    avatarLabel: 'Your avatar',
    avatarChange: 'Choose or design it',
    avatarDone: 'Use this avatar',
    pinLabel: 'PIN (optional)',
    pinHint: '4 to 6 numbers. It will be asked on this device before your profile opens.',
    pinWrongShape: 'The PIN needs 4 to 6 numbers.',
    create: 'Create my profile',
    loginTitle: 'Open your profile with your key',
    loginHint: 'The key has 24 letters and numbers. Capitals, spaces and dashes do not matter.',
    keyLabel: 'Your personal key',
    remember: 'Keep my profile on this device',
    open: 'Open my profile',
    pinTitle: (name) => `Hi, ${name}. Enter your PIN`,
    pinEnter: 'PIN',
    pinWrong: (left) => (left === 1 ? 'That is not the PIN. 1 try left before a pause.' : `That is not the PIN. ${left} tries left before a pause.`),
    pinWait: (seconds) => `Too many tries. Wait ${seconds} seconds and try again.`,
    pinForgot: 'I forgot my PIN: use my personal key',
    keyGone: 'This device no longer has the key for this profile. Enter your personal key.',
    full: (most) => `This device already has ${most} profiles. Remove one in Settings to add another.`,
    working: 'One moment…',
    close: 'Close',
    readyTitle: (name) => `Your profile is ready, ${name}`,
    readyHint: 'On this device you just tap your name. To open it on another one, you need this personal key:',
    newKeyTitle: 'This is your new personal key',
    onceWarning: 'Save it now. It is shown only once, and nobody can look it up for you later.',
    notKept: 'This browser cannot remember your profile, so you will need the key every time.',
    copy: 'Copy key',
    copied: 'Copied',
    download: 'Download it',
    start: 'I saved it, start learning',
    done: 'I saved it',
    fileText: (key) => `Ivrit Sheli — your personal key\n\n${key}\n\nOpen the app, choose "I have a personal key" and paste it.\nKeep this file private: whoever has the key can open your profile.\n`,
    settingsTitle: 'Your key and PIN',
    settingsHelp: 'Lost your personal key? Make a new one. The old key stops working and your other devices are signed out.',
    makeNewKey: 'Make a new key',
    pinOn: 'This device asks for your PIN.',
    pinOff: 'This device opens your profile without a PIN.',
    pinCurrent: 'Current PIN',
    pinNew: 'New PIN (4 to 6 numbers)',
    pinSave: 'Save PIN',
    pinRemove: 'Remove PIN',
    pinSaved: 'PIN saved on this device.',
    pinRemoved: 'PIN removed from this device.',
    pinNeedsKey: 'To use a PIN here, make a new key first.',
  },
  es: {
    createTitle: 'Crea tu perfil',
    createHint: 'Sin correo y sin Google. Tus palabras, tu racha y tus premios se guardan en tu propia cuenta.',
    nameLabel: 'Tu nombre',
    avatarLabel: 'Tu avatar',
    avatarChange: 'Elegirlo o diseñarlo',
    avatarDone: 'Usar este avatar',
    pinLabel: 'PIN (opcional)',
    pinHint: 'De 4 a 6 números. Este aparato lo pedirá antes de abrir tu perfil.',
    pinWrongShape: 'El PIN necesita de 4 a 6 números.',
    create: 'Crear mi perfil',
    loginTitle: 'Abre tu perfil con tu clave',
    loginHint: 'La clave tiene 24 letras y números. Dan igual las mayúsculas, los espacios y los guiones.',
    keyLabel: 'Tu clave personal',
    remember: 'Guardar mi perfil en este aparato',
    open: 'Abrir mi perfil',
    pinTitle: (name) => `Hola, ${name}. Escribe tu PIN`,
    pinEnter: 'PIN',
    pinWrong: (left) => (left === 1 ? 'Ese no es el PIN. Queda 1 intento antes de una pausa.' : `Ese no es el PIN. Quedan ${left} intentos antes de una pausa.`),
    pinWait: (seconds) => `Demasiados intentos. Espera ${seconds} segundos y prueba otra vez.`,
    pinForgot: 'Olvidé mi PIN: usar mi clave personal',
    keyGone: 'Este aparato ya no tiene la clave de este perfil. Escribe tu clave personal.',
    full: (most) => `Este aparato ya tiene ${most} perfiles. Quita uno en Ajustes para añadir otro.`,
    working: 'Un momento…',
    close: 'Cerrar',
    readyTitle: (name) => `Tu perfil está listo, ${name}`,
    readyHint: 'En este aparato basta con tocar tu nombre. Para abrirlo en otro necesitas esta clave personal:',
    newKeyTitle: 'Esta es tu nueva clave personal',
    onceWarning: 'Guárdala ahora. Solo se muestra una vez y nadie podrá buscarla por ti después.',
    notKept: 'Este navegador no puede recordar tu perfil, así que necesitarás la clave cada vez.',
    copy: 'Copiar clave',
    copied: 'Copiada',
    download: 'Descargarla',
    start: 'Ya la guardé, empezar',
    done: 'Ya la guardé',
    fileText: (key) => `Ivrit Sheli — tu clave personal\n\n${key}\n\nAbre la app, elige «Ya tengo una clave personal» y pégala.\nNo compartas este archivo: quien tenga la clave puede abrir tu perfil.\n`,
    settingsTitle: 'Tu clave y tu PIN',
    settingsHelp: '¿Perdiste tu clave personal? Crea otra. La anterior deja de funcionar y se cierra la sesión en tus otros aparatos.',
    makeNewKey: 'Crear una clave nueva',
    pinOn: 'Este aparato pide tu PIN.',
    pinOff: 'Este aparato abre tu perfil sin PIN.',
    pinCurrent: 'PIN actual',
    pinNew: 'PIN nuevo (de 4 a 6 números)',
    pinSave: 'Guardar PIN',
    pinRemove: 'Quitar PIN',
    pinSaved: 'PIN guardado en este aparato.',
    pinRemoved: 'PIN quitado de este aparato.',
    pinNeedsKey: 'Para usar un PIN aquí, crea antes una clave nueva.',
  },
  he: {
    createTitle: 'יצירת פרופיל',
    createHint: 'בלי אימייל ובלי Google. המילים, הרצף והפרסים נשמרים בחשבון משלך.',
    nameLabel: 'השם שלך',
    avatarLabel: 'האווטר שלך',
    avatarChange: 'בחירה או עיצוב',
    avatarDone: 'להשתמש באווטר הזה',
    pinLabel: 'קוד אישי (לא חובה)',
    pinHint: '4 עד 6 ספרות. המכשיר הזה יבקש את הקוד לפני פתיחת הפרופיל.',
    pinWrongShape: 'הקוד צריך להיות בן 4 עד 6 ספרות.',
    create: 'יצירת הפרופיל שלי',
    loginTitle: 'פתיחת הפרופיל עם המפתח',
    loginHint: 'במפתח יש 24 אותיות באנגלית וספרות. אין חשיבות לאותיות גדולות, לרווחים ולמקפים.',
    keyLabel: 'המפתח האישי שלך',
    remember: 'לשמור את הפרופיל במכשיר הזה',
    open: 'פתיחת הפרופיל שלי',
    pinTitle: (name) => `שלום, ${name}. מה הקוד האישי?`,
    pinEnter: 'קוד אישי',
    pinWrong: (left) => (left === 1 ? 'זה לא הקוד. נשאר ניסיון אחד לפני הפסקה.' : `זה לא הקוד. נשארו ${left} ניסיונות לפני הפסקה.`),
    pinWait: (seconds) => `היו יותר מדי ניסיונות. יש להמתין ${seconds} שניות ולנסות שוב.`,
    pinForgot: 'שכחתי את הקוד: כניסה עם המפתח האישי',
    keyGone: 'המפתח של הפרופיל הזה כבר לא שמור במכשיר. יש להזין את המפתח האישי.',
    full: (most) => `במכשיר הזה כבר יש ${most} פרופילים. כדי להוסיף עוד אחד, אפשר להסיר פרופיל בהגדרות.`,
    working: 'רק רגע…',
    close: 'סגירה',
    readyTitle: (name) => `הפרופיל שלך מוכן, ${name}`,
    readyHint: 'במכשיר הזה מספיק ללחוץ על השם. כדי לפתוח אותו במכשיר אחר צריך את המפתח האישי הזה:',
    newKeyTitle: 'זה המפתח האישי החדש שלך',
    onceWarning: 'כדאי לשמור אותו עכשיו. הוא מוצג פעם אחת בלבד, ואי אפשר לשחזר אותו אחר כך.',
    notKept: 'הדפדפן הזה לא יכול לזכור את הפרופיל, ולכן צריך את המפתח בכל כניסה.',
    copy: 'העתקת המפתח',
    copied: 'הועתק',
    download: 'הורדת המפתח',
    start: 'שמרתי, אפשר להתחיל',
    done: 'שמרתי',
    fileText: (key) => `עברית שלי — המפתח האישי שלך\n\n${key}\n\nפותחים את האפליקציה, בוחרים "יש לי מפתח אישי" ומדביקים אותו.\nלא לשתף את הקובץ: מי שמחזיק במפתח יכול לפתוח את הפרופיל.\n`,
    settingsTitle: 'המפתח והקוד שלך',
    settingsHelp: 'המפתח האישי אבד? אפשר ליצור חדש. המפתח הקודם יפסיק לעבוד, והמכשירים האחרים ינותקו.',
    makeNewKey: 'יצירת מפתח חדש',
    pinOn: 'המכשיר הזה מבקש את הקוד האישי.',
    pinOff: 'המכשיר הזה פותח את הפרופיל בלי קוד.',
    pinCurrent: 'הקוד הנוכחי',
    pinNew: 'קוד חדש (4 עד 6 ספרות)',
    pinSave: 'שמירת הקוד',
    pinRemove: 'הסרת הקוד',
    pinSaved: 'הקוד נשמר במכשיר הזה.',
    pinRemoved: 'הקוד הוסר מהמכשיר הזה.',
    pinNeedsKey: 'כדי להשתמש כאן בקוד, צריך קודם ליצור מפתח חדש.',
  },
};

export function keyAccountCopy(locale: Locale): KeyAccountCopy {
  return COPY[locale];
}
