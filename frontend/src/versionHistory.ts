import type { Locale } from './types';

export interface VersionHistoryEntry {
  name: string;
  date: string;
  highlights: string[];
}

export const VERSION_HISTORY_COPY: Record<Locale, { title: string, summary: string, versions: VersionHistoryEntry[] }> = {
  en: {
    title: 'Release history',
    summary: 'Chronological timeline of all major engine and visual milestones.',
    versions: [
      {
        name: '2.14.0 — A Painted World',
        date: '2026-12-27',
        highlights: [
          'Status: private candidate. The latest published source release is v2.13.0.',
          'All 240 words open on a detailed painting of everyday life in Israel, and each one moves when you touch it.',
          'A profile with 100 levels, a level for every word, 90 picture frames and 40 Hebrew phrases to unlock.',
          'An avatar studio with 48 painted portraits and a maker built from painted faces, hair, clothes and places.',
          'Daily lessons chosen for you, three goals for the day, and ideas for using Hebrew away from the screen.',
        ],
      },
      {
        name: '2.13.0 — Living Painted Scenes',
        date: '2026-11-02',
        highlights: [
          'Published on GitHub as source release v2.13.0 on 2026-11-03.',
          'Painted settings of everyday Israel, with dark-theme versions, behind 157 of the 165 paintable scenes.',
          'One family of adults with faces, sleeves and hands runs through all 240 exact scenes.',
          'Scenes replay on a tap and wake once when they come into view, still within five seconds.',
          'Your theme and language are saved with your profile, and Today greets you by the name you chose.',
        ],
      },
      {
        name: '2.12.3 — Clear Counting & Safer Visuals',
        date: '2026-08-27',
        highlights: [
          'Status: PRIVATE CANDIDATE — unpublished. The latest published source release remains v2.12.2.',
          'Replaced the culturally ambiguous one-finger scene with one coffee cup, matching the feminine counting form אחת.',
          'Led the ambient number spotlight with שתיים and its two-cup illustration for clearer public visual proof.',
          'Made the offline dictionary export reproducible by checking all 240 source and public visual descriptions.',
          'Hardened the served-path Playwright preflight and index cache against stale Vite bundles.',
        ],
      },
      {
        name: '2.12.2 — Visual Harmony & Resilience',
        date: '2026-08-27',
        highlights: [
          'Added guarded PostgreSQL connection pooling while preserving the restricted runtime role and row-level security.',
          'Unified 15 diverse vector avatar presets under a consistent 2D flat editorial illustration design language.',
          'Drew the "Ivrit" wordmark as Hebraized letterforms with a heavy roof, thin stems and scribal crowns, so the logo is identical offline.',
          'Added responsive Israel journey art and 240 exact semantic scenes across thumbnail, card and hero contexts.',
          'Hardened theme selection, mobile navigation, RTL reflow, browser accessibility and the Nocturne app identity.',
        ],
      },
      {
        name: '2.12.0 — Living Hebrew Nocturne',
        date: '2026-08-14',
        highlights: [
          'Deepened all 240 semantic scenes with adult anatomy and stronger movement context.',
          'Added a collapsible global journey tray for seven regional scenes.',
          'Reworked VisualQAGallery as an editorial review surface with trilingual metadata.',
        ],
      },
      {
        name: '2.11.0 — Living Hebrew Field Notes',
        date: '2026-08-14',
        highlights: [
          'Introduced full 240-scene art direction with five composition families.',
          'Strengthened scene anchors and recognition behavior for fine-detail scenes.',
          'Expanded trilingual catalog review features and metadata.',
        ],
      },
      {
        name: '2.10.0 — Private Consolidation',
        date: '2026-08-13',
        highlights: [
          'Stabilized label parity and core route contracts.',
          'Added repository verification and cross-module consistency gates.',
          'Improved local identity and storage handling for saved profiles.',
        ],
      },
      {
        name: '2.9.2 — Brand & Private Access',
        date: '2026-07-28',
        highlights: [
          'Added the reusable wordmark and explicit local/demo/cloud identity boundaries.',
          'Defined clear onboarding paths between read-only demo and writable local mode.',
          'Prepared safer account continuity for upcoming auth work.',
        ],
      },
      {
        name: '2.9.1 — Hebrew Alphabet Studio',
        date: '2026-07-27',
        highlights: [
          'Added dedicated Alphabet Studio teaching 22 Hebrew letters and 5 final forms (sofit).',
          'Integrated audio pronunciation, real-word vocabulary anchors, and stroke order awareness.',
        ],
      },
      {
        name: '2.9.0 — Listening Coach & Web Push',
        date: '2026-07-27',
        highlights: [
          'Added self-hosted Hebrew speech transcription and practice evaluation.',
          'Introduced optional Web Push daily reminder notifications with full device ownership.',
          'Hardened PostgreSQL tenant isolation on cloud accounts.',
        ],
      },
      {
        name: '2.8.0 — Warm Illustrated Journey',
        date: '2026-07-26',
        highlights: [
          'Introduced 3-word beginner onboarding before login (Shalom, Toda, Bevakasha).',
          'Structured Guided, Explorer, and Experienced learner mode branches.',
          'Enriched empty states, high contrast, and responsive touch ergonomics.',
        ],
      },
      {
        name: '2.4.0 — Contest Edition (Public Baseline)',
        date: '2026-07-21',
        highlights: [
          'Official stable build submitted for the OpenAI Build Week competition.',
          'Shipped guided read-only contest tour and baseline curriculum engine.',
        ],
      },
      {
        name: '2.1.1 — Platform Hardening',
        date: '2026-07-16',
        highlights: [
          'Synced runtime identity across frontend, backend, and API contracts.',
          'Added stronger deployment and PostgreSQL-backed verification.',
          'Expanded test and operational coverage.',
        ],
      },
      {
        name: '2.1.0 — Cloud Identity & OAuth',
        date: '2026-07-16',
        highlights: [
          'Shipped secure OAuth flow and tenant-isolated sessions.',
          'Added PostgreSQL persistence and tenant boundaries.',
          'Expanded production checks and deployment hardening.',
        ],
      },
      {
        name: '2.0.0 — Ivrit Sheli Architecture',
        date: '2026-07-16',
        highlights: [
          'Shipped cloud + SQLite foundation with tenant-safe sessions.',
          'Added learning, audio, and persistence workflows.',
          'Created the first full verification pipeline and observability layer.',
        ],
      },
      {
        name: '1.0.0 — Initial Private Engine',
        date: '2026-07-15',
        highlights: [
          'Launched local-first FastAPI + SQLite with exact scene core.',
          'Added adaptive review, pronunciation, and profile learning flows.',
        ],
      },
    ]
  },
  es: {
    title: 'Historial de versiones',
    summary: 'Cronología completa y ordenada de todos los hitos visuales y de ingeniería.',
    versions: [
      {
        name: '2.14.0 — Un mundo pintado',
        date: '2026-12-27',
        highlights: [
          'Estado: candidata privada. La última versión publicada es la v2.13.0.',
          'Las 240 palabras se abren con una pintura detallada de la vida diaria en Israel, y cada una se mueve al tocarla.',
          'Un perfil con 100 niveles, un nivel para cada palabra, 90 marcos y 40 frases en hebreo por desbloquear.',
          'Un estudio de avatares con 48 retratos pintados y un creador con caras, peinados, ropa y lugares pintados.',
          'Lecciones diarias elegidas para ti, tres objetivos para el día e ideas para usar el hebreo fuera de la pantalla.',
        ],
      },
      {
        name: '2.13.0 — Escenas pintadas vivas',
        date: '2026-11-02',
        highlights: [
          'Publicada en GitHub como versión de código v2.13.0 el 2026-11-03.',
          'Lugares pintados del Israel cotidiano, con versión oscura, detrás de 157 de las 165 escenas pintables.',
          'Una misma familia de adultos, con caras, mangas y manos, recorre las 240 escenas exactas.',
          'Las escenas se mueven al tocarlas y despiertan una vez al aparecer, siempre en menos de cinco segundos.',
          'Tu tema y tu idioma se guardan en tu perfil, y «Hoy» te saluda con el nombre que elegiste.',
        ],
      },
      {
        name: '2.12.3 — Conteo claro y visuales más seguros',
        date: '2026-08-27',
        highlights: [
          'Estado: CANDIDATO PRIVADO — no publicado. El último release de código publicado sigue siendo v2.12.2.',
          'Sustituyó la escena culturalmente ambigua de un dedo por una taza de café, coherente con la forma femenina אחת.',
          'El bloque numérico ambiental empieza con שתיים y su ilustración de dos tazas para una prueba visual pública más clara.',
          'Hizo reproducible la exportación offline al comparar las 240 descripciones visuales de la fuente y del JSON público.',
          'Reforzó el preflight de Playwright y la caché del índice contra bundles Vite obsoletos.',
        ],
      },
      {
        name: '2.12.2 — Armonía visual y resiliencia',
        date: '2026-08-27',
        highlights: [
          'Pool de conexiones PostgreSQL protegido, manteniendo el rol de ejecución restringido y la seguridad por filas.',
          'Colección completa de 15 avatares vectoriales homogéneos en estilo editorial 2D plano con fondo turquesa.',
          'Dibujó el logotipo "Ivrit" con letras de construcción hebrea —techo pesado, palos finos y coronas de escriba—, idéntico sin conexión.',
          'Arte adaptable del recorrido por Israel y 240 escenas semánticas exactas en miniatura, tarjeta y hero.',
          'Refuerzo de temas, navegación móvil, reflujo RTL, accesibilidad en navegador e identidad Nocturne.',
        ],
      },
      {
        name: '2.12.0 — Living Hebrew Nocturne',
        date: '2026-08-14',
        highlights: [
          'Refinó las 240 escenas semánticas con anatomía adulta y contexto de acción.',
          'Añadió bandeja de recorrido colapsable con siete escenas regionales.',
          'Rediseñó VisualQAGallery como una superficie editorial trilingüe de revisión.',
        ],
      },
      {
        name: '2.11.0 — Living Hebrew Field Notes',
        date: '2026-08-14',
        highlights: [
          'Introdujo dirección artística completa de 240 escenas con cinco familias.',
          'Mejoró anclaje y reconocimiento en escenas de detalle fino.',
          'Amplió herramientas de revisión trilingüe y metadatos de escenas.',
        ],
      },
      {
        name: '2.10.0 — Consolidación privada',
        date: '2026-08-13',
        highlights: [
          'Estabilizó la paridad de labels y contratos del núcleo.',
          'Añadió verificación del repositorio y consistencia entre módulos.',
          'Mejoró identidad local y manejo de perfiles guardados.',
        ],
      },
      {
        name: '2.9.2 — Marca y acceso privado',
        date: '2026-07-28',
        highlights: [
          'Añadió wordmark reutilizable y límites claros de identidad.',
          'Definió rutas de acceso para demo de solo lectura y modo local editable.',
          'Preparó continuidad de cuenta para trabajo de autenticación posterior.',
        ],
      },
      {
        name: '2.9.1 — Estudio del Alfabeto Hebreo',
        date: '2026-07-27',
        highlights: [
          'Módulo interactivo para aprender las 22 letras hebreas y sus 5 formas finales (sofit).',
          'Pronunciación en audio, palabras ancla ilustradas y guía de trazos.',
        ],
      },
      {
        name: '2.9.0 — Coach de voz y Web Push',
        date: '2026-07-27',
        highlights: [
          'Reconocimiento y evaluación de pronunciación en hebreo.',
          'Recordatorios diarios Web Push configurables y controlados por el dispositivo.',
          'Aislamiento estricto de datos en cuentas PostgreSQL.',
        ],
      },
      {
        name: '2.8.0 — Viaje ilustrado cálido',
        date: '2026-07-26',
        highlights: [
          'Lección inicial de 3 palabras antes del registro (Shalom, Toda, Bevakasha).',
          'Modos Guiado, Explorador y Experimentado para diferentes ritmos de aprendizaje.',
          'Mejora de accesibilidad, contrastes altos y ergonomía táctil responsive.',
        ],
      },
      {
        name: '2.4.0 — Contest Edition (Público congelado)',
        date: '2026-07-21',
        highlights: [
          'Versión pública estable presentada para el concurso de OpenAI.',
          'Tour guiado de demostración y motor pedagógico inicial.',
        ],
      },
      {
        name: '2.1.1 — Fortalecimiento de plataforma',
        date: '2026-07-16',
        highlights: [
          'Sincronizó identidad de runtime entre frontend, backend y API.',
          'Añadió despliegue más robusto con validación PostgreSQL.',
          'Amplió cobertura de pruebas y operación.',
        ],
      },
      {
        name: '2.1.0 — Identidad en la nube',
        date: '2026-07-16',
        highlights: [
          'Lanzó OAuth seguro y sesiones con separación por tenant.',
          'Añadió persistencia PostgreSQL y límites de aislamiento.',
          'Mejoró checks de operación y endurecimiento de despliegue.',
        ],
      },
      {
        name: '2.0.0 — Arquitectura de Ivrit Sheli',
        date: '2026-07-16',
        highlights: [
          'Lanzó la base de nube local-first con sesiones tenant-safe.',
          'Añadió aprendizaje, audio y flujos de progreso persistentes.',
          'Creó el primer pipeline de verificación y observabilidad.',
        ],
      },
      {
        name: '1.0.0 — Motor inicial',
        date: '2026-07-15',
        highlights: [
          'Lanzó FastAPI + SQLite local-first con núcleo semántico.',
          'Añadió revisión, pronunciación y progreso por perfil.',
        ],
      },
    ]
  },
  he: {
    title: 'יומן גרסאות',
    summary: 'ציר זמן כרונולוגי מלא ומסודר של כל אבני הדרך.',
    versions: [
      {
        name: '2.14.0 — עולם מצויר',
        date: '2026-12-27',
        highlights: [
          'סטטוס: מועמדת פרטית. הגרסה האחרונה שפורסמה היא v2.13.0.',
          'כל 240 המילים נפתחות בציור מפורט מחיי היומיום בישראל, וכל אחת זזה במגע.',
          'פרופיל עם 100 רמות, רמה לכל מילה, 90 מסגרות ו-40 ביטויים בעברית לפתוח.',
          'סטודיו לדמויות עם 48 דיוקנאות מצוירים ואפשרות להרכיב דמות מפנים, שיער, בגדים ומקומות מצוירים.',
          'שיעורים יומיים שנבחרו בשבילך, שלוש מטרות ליום ורעיונות לשימוש בעברית מחוץ למסך.',
        ],
      },
      {
        name: '2.13.0 — סצנות מצוירות חיות',
        date: '2026-11-02',
        highlights: [
          'פורסמה ב-GitHub כגרסת קוד מקור v2.13.0 ב-2026-11-03.',
          'מקומות מצוירים מהחיים בישראל, עם גרסה כהה, מאחורי 157 מתוך 165 הסצנות שאפשר לצייר.',
          'אותה משפחת מבוגרים, עם פנים, שרוולים וידיים, מופיעה בכל 240 הסצנות.',
          'הסצנות זזות בנגיעה ומתעוררות פעם אחת כשהן מופיעות, תמיד בפחות מחמש שניות.',
          'ערכת הנושא והשפה נשמרות בפרופיל, ומסך „היום“ מברך אותך בשם שבחרת.',
        ],
      },
      {
        name: '2.12.3 — ספירה ברורה וחזות בטוחה יותר',
        date: '2026-08-27',
        highlights: [
          'סטטוס: מועמד פרטי — טרם פורסם. מהדורת קוד המקור האחרונה שפורסמה היא עדיין v2.12.2.',
          'מחוות האצבע העמומה הוחלפה בכוס קפה אחת, בהתאם לצורת הספירה הנקבית אחת.',
          'קבוצת המספרים היומית מתחילה ב־שתיים ובאיור של שתי כוסות כדי ליצור הוכחה חזותית ברורה יותר.',
          'ייצוא המילון הלא־מקוון נעשה שחזורי באמצעות השוואת כל 240 התיאורים החזותיים בין המקור ל־JSON הציבורי.',
          'חוזקו בדיקת הקדם של Playwright ומטמון דף הכניסה מול חבילות Vite מיושנות.',
        ],
      },
      {
        name: '2.12.2 — הרמוניה חזותית ועמידות',
        date: '2026-08-27',
        highlights: [
          'נוסף מאגר חיבורי PostgreSQL מוגן תוך שמירה על תפקיד הרצה מוגבל ואבטחה ברמת השורה.',
          'אוסף של 15 אווטארים וקטוריים אחידים בשפת איור עריכתית דו-ממדית.',
          'טיפוגרפיה מונומנטלית בהשראת הכתב העברי עבור סימן המילה Ivrit Sheli.',
          'נוספו אמנות מסע רספונסיבית בישראל ו-240 סצנות סמנטיות מדויקות בשלושה גדלים.',
          'חוזקו בחירת ערכת הנושא, הניווט בנייד, זרימת RTL, נגישות בדפדפן וזהות Nocturne.',
        ],
      },
      {
        name: '2.12.0 — Living Hebrew Nocturne',
        date: '2026-08-14',
        highlights: [
          'העמיקה את 240 הסצנות הסמנטיות באנטרגיה מבוגרת והקשר תנועתי.',
          'הוסיפה מגש מסע מתקפל לשבע תמונות אזוריות.',
          'שיחזרה מחדש את VisualQAGallery כמרחב עבודה עריכתי תלת-לשוני.',
        ],
      },
      {
        name: '2.11.0 — Living Hebrew Field Notes',
        date: '2026-08-14',
        highlights: [
          'הכנסת דיגיטציה אמנותית של 240 סצנות עם חמש משפחות קומפוזיציה.',
          'שיפור עוגנים וזיהוי בסצנות בדק אחר.',
          'הרחבת תכונות בדיקה עם מידע טריליוני טריאוני.',
        ],
      },
      {
        name: '2.10.0 — איחוד פרטי',
        date: '2026-08-13',
        highlights: [
          'יישור פריטי זיהוי והסכמי ליבה.',
          'הוספת בדיקות קונסיסטנטיות בין מודולים ומאגר.',
          'חיזוק ניהול זהות מקומית של פרופילים שמורים.',
        ],
      },
      {
        name: '2.9.2 — מותג וגישה פרטית',
        date: '2026-07-28',
        highlights: [
          'הוספת סימן מילה חוזר והפרדה בין מצב דמו למצב ענן מקומי.',
          'הגדרת נתיבי כניסה ברורים לדמו קריאה-רק מול מצב מקומי.',
          'הכנת רצף המשכיות חשבון לצעדים הבאים.',
        ],
      },
      {
        name: '2.9.1 — סטודיו לאלפבית עברי',
        date: '2026-07-27',
        highlights: [
          'הוראת 22 האותיות ו-5 האותיות הסופיות באופן אינטראקטיבי.',
          'הגיית שמע, דוגמאות מילים מהמציאות ותרגול זיהוי.',
        ],
      },
      {
        name: '2.9.0 — אימון קולי והודעות',
        date: '2026-07-27',
        highlights: [
          'תמלול שמע עצמי ומשוב דיבור מדויק.',
          'התראות יומיות Web Push בשליטת המכשיר.',
          'בידוד מסדי נתונים מרובי משתמשים ב-PostgreSQL.',
        ],
      },
      {
        name: '2.8.0 — מסע מאויר חם',
        date: '2026-07-26',
        highlights: [
          'שיעור ראשון של 3 מילים שימושיות לפני יצירת חשבון (שלום, תודה, בבקשה).',
          'מצבי למידה מונחה, חוקר ומנוסה.',
          'נגישות משופרת ועיצוב מותאם לנייד.',
        ],
      },
      {
        name: '2.4.0 — מהדורת תחרות (קפואה)',
        date: '2026-07-21',
        highlights: [
          'מהדורה יציבה רשמית שהוגשה לתחרות OpenAI.',
          'סיור היכרות לקריאה בלבד ומנוע פדגוגי בסיסי.',
        ],
      },
      {
        name: '2.1.1 — הקשחת פלטפורמה',
        date: '2026-07-16',
        highlights: [
          'סנכרון זהות ריצה בין ממשק, שרת ו-API.',
          'בדיקות פריסה ואימות נתונים ב-PostgreSQL.',
        ],
      },
      {
        name: '2.1.0 — זהות ענן ו-OAuth',
        date: '2026-07-16',
        highlights: [
          'הוספת אימות מאובטח וסשנים מבודדים.',
          'שמירה מבודדת ב-PostgreSQL.',
        ],
      },
      {
        name: '2.0.0 — ארכיטקטורת Ivrit Sheli',
        date: '2026-07-16',
        highlights: [
          'תשתית ענן + SQLite עם סשנים מבודדים.',
          'זרימות למידה, שמע והתקדמות עקבית.',
        ],
      },
      {
        name: '1.0.0 — מנוע ראשוני',
        date: '2026-07-15',
        highlights: [
          'השקת FastAPI + SQLite עם ליבת 240 סצנות סמנטיות.',
          'חזרות מרווחות והתאמה אישית.',
        ],
      },
    ]
  }
};
