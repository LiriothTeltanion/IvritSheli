"""Everyday A1 additions to the built-in Hebrew starter lexicon.

Sixty words that a newcomer meets in the first weeks: the body, clothes, feelings, colours and the market.
They extend the 240-entry collection without changing any earlier entry. Feelings and colours are given in the
masculine form, and a reading hint adds the feminine one.
"""

from __future__ import annotations

from collections.abc import Sequence
from typing import Any

from ivrit_sheli.starter_lexicon_v4 import _concept, _reading_hint, _Row

STARTER_PROVENANCE_V5 = "Ivrit Sheli editorial review; A1 everyday words sense v2.9"

# The feminine form of every feeling and colour, with niqqud and romanization.
FEMININE: dict[str, tuple[str, str]] = {
    "feelings.happy": ("שְׂמֵחָה", "smekha"),
    "feelings.sad": ("עֲצוּבָה", "atsuva"),
    "feelings.tired": ("עֲיֵפָה", "ayefa"),
    "feelings.angry": ("כּוֹעֶסֶת", "ko'eset"),
    "feelings.afraid": ("מְפַחֶדֶת", "mefakhedet"),
    "feelings.calm": ("רְגוּעָה", "regu'a"),
    "feelings.excited": ("מִתְרַגֶּשֶׁת", "mitrageshet"),
    "feelings.surprised": ("מֻפְתַּעַת", "mufta'at"),
    "feelings.bored": ("מְשֻׁעֲמֶמֶת", "meshu'amemet"),
    "feelings.in_love": ("מְאֹהֶבֶת", "me'ohevet"),
    "feelings.proud": ("גֵּאָה", "ge'a"),
    "feelings.lonely": ("בּוֹדֵדָה", "bodeda"),
    "colors.red": ("אֲדֻמָּה", "aduma"),
    "colors.blue": ("כְּחֻלָּה", "kekhula"),
    "colors.green": ("יְרֻקָּה", "yeruka"),
    "colors.yellow": ("צְהֻבָּה", "tsehuba"),
    "colors.orange": ("כְּתֻמָּה", "ktuma"),
    "colors.purple": ("סְגֻלָּה", "sgula"),
    "colors.pink": ("וְרֻדָּה", "vruda"),
    "colors.white": ("לְבָנָה", "levana"),
    "colors.black": ("שְׁחוֹרָה", "shkhora"),
    "colors.gray": ("אֲפֹרָה", "afora"),
    "colors.brown": ("חוּמָה", "khuma"),
    "colors.golden": ("זְהֻבָּה", "zehuba"),
}


def _category(category: str, rows: Sequence[_Row]) -> tuple[dict[str, Any], ...]:
    """Build one theme, at level A1 and with its feminine forms."""
    entries = []
    for row in rows:
        feminine = FEMININE.get(row.visual_id)
        hints = (
            [
                _reading_hint(
                    display=feminine[0],
                    note_en=f"Feminine: {feminine[1]}.",
                    note_es=f"En femenino: {feminine[1].replace('kh', 'j')}.",
                    note_he=f"בנקבה: {feminine[0]}.",
                )
            ]
            if feminine
            else []
        )
        entries.append(
            {
                **_concept(row, category),
                "level": "A1",
                "provenance": STARTER_PROVENANCE_V5,
                "reading_hints": hints,
            }
        )
    return tuple(entries)


BODY = _category(
    "body",
    (
        _Row("ראש", "רֹאשׁ", "rosh", "noun", "head", "cabeza", "body.head", "🙆", "a woman touching the top of her head", "una mujer que se toca la cabeza", "אישה נוגעת בראש שלה", "כואב לי הראש.", "My head hurts.", "Me duele la cabeza.", "Ko'ev li ha-rosh.", "masculine"),
        _Row("עין", "עַיִן", "ayin", "noun", "eye", "ojo", "body.eye", "👁️", "one green eye seen from very close", "un ojo verde visto muy de cerca", "עין ירוקה מקרוב", "כואבת לי העין.", "My eye hurts.", "Me duele el ojo.", "Ko'evet li ha-ayin.", "feminine"),
        _Row("אוזן", "אֹזֶן", "ozen", "noun", "ear", "oreja; oído", "body.ear", "👂", "an older man cupping a hand behind his ear", "un hombre mayor con la mano detrás de la oreja", "איש מבוגר מצמיד יד לאוזן", "האוזן שלי כואבת.", "My ear hurts.", "Me duele el oído.", "Ha-ozen sheli ko'evet.", "feminine"),
        _Row("אף", "אַף", "af", "noun", "nose", "nariz", "body.nose", "👃", "a young woman pointing at her nose", "una joven que se señala la nariz", "צעירה מצביעה על האף שלה", "האף שלי סתום.", "My nose is blocked.", "Tengo la nariz tapada.", "Ha-af sheli satum.", "masculine"),
        _Row("פה", "פֶּה", "pe", "noun", "mouth", "boca", "body.mouth", "👄", "a man with a wide open smile", "un hombre con la boca abierta en una sonrisa", "איש עם פה פתוח בחיוך", "תפתח את הפה, בבקשה.", "Open your mouth, please.", "Abre la boca, por favor.", "Tiftakh et ha-pe, bevakasha.", "masculine"),
        _Row("יד", "יָד", "yad", "noun", "hand; arm", "mano; brazo", "body.hand", "🖐️", "an open hand with five fingers", "una mano abierta con cinco dedos", "יד פתוחה עם חמש אצבעות", "תן לי יד.", "Give me your hand.", "Dame la mano.", "Ten li yad.", "feminine"),
        _Row("רגל", "רֶגֶל", "regel", "noun", "leg; foot", "pierna; pie", "body.leg", "🦵", "a runner stretching one leg on a bench", "una corredora que estira una pierna en un banco", "רצה מותחת רגל על ספסל", "כואבת לי הרגל.", "My leg hurts.", "Me duele la pierna.", "Ko'evet li ha-regel.", "feminine"),
        _Row("גב", "גַּב", "gav", "noun", "back", "espalda", "body.back", "🧍", "a man seen from behind with a hand on his lower back", "un hombre de espaldas con la mano en la zona lumbar", "איש מאחור עם יד על הגב", "כואב לי הגב.", "My back hurts.", "Me duele la espalda.", "Ko'ev li ha-gav.", "masculine"),
        _Row("לב", "לֵב", "lev", "noun", "heart", "corazón", "body.heart", "❤️", "a woman with her hands on a glowing heart", "una mujer con las manos sobre un corazón que brilla", "אישה עם ידיים על לב זוהר", "הלב שלי דופק מהר.", "My heart is beating fast.", "El corazón me late rápido.", "Ha-lev sheli dofek maher.", "masculine"),
        _Row("בטן", "בֶּטֶן", "beten", "noun", "stomach; belly", "barriga; vientre", "body.stomach", "🩹", "a young man holding his belly", "un joven que se sujeta la barriga", "צעיר מחזיק את הבטן", "כואבת לי הבטן.", "My stomach hurts.", "Me duele la barriga.", "Ko'evet li ha-beten.", "feminine"),
        _Row("שן", "שֵׁן", "shen", "noun", "tooth", "diente; muela", "body.tooth", "🦷", "a clean white tooth beside a toothbrush", "una muela blanca y limpia junto a un cepillo", "שן לבנה ונקייה ליד מברשת שיניים", "השן הזאת כואבת.", "This tooth hurts.", "Me duele esta muela.", "Ha-shen ha-zot ko'evet.", "feminine"),
        _Row("שיער", "שֵׂעָר", "se'ar", "noun", "hair", "pelo", "body.hair", "💇", "a woman running her fingers through long hair", "una mujer que se pasa los dedos por el pelo largo", "אישה מעבירה אצבעות בשיער ארוך", "יש לו שיער קצר.", "He has short hair.", "Tiene el pelo corto.", "Yesh lo se'ar katsar.", "masculine"),
    ),
)

CLOTHES = _category(
    "clothes",
    (
        _Row("חולצה", "חֻלְצָה", "khultsa", "noun", "shirt", "camisa; camiseta", "clothes.shirt", "👕", "a light blue shirt on a hanger", "una camisa celeste en una percha", "חולצה תכולה על קולב", "החולצה הזאת יפה.", "This shirt is nice.", "Esta camisa es bonita.", "Ha-khultsa ha-zot yafa.", "feminine"),
        _Row("מכנסיים", "מִכְנָסַיִם", "mikhnasayim", "noun", "trousers; pants", "pantalones", "clothes.trousers", "👖", "beige trousers on a clothes line", "unos pantalones beige en un tendedero", "מכנסיים בצבע בז׳ על חבל כביסה", "המכנסיים ארוכים מדי.", "The trousers are too long.", "Los pantalones son demasiado largos.", "Ha-mikhnasayim arukim midai.", "masculine plural"),
        _Row("שמלה", "שִׂמְלָה", "simla", "noun", "dress", "vestido", "clothes.dress", "👗", "a woman twirling in a yellow dress", "una mujer que gira con un vestido amarillo", "אישה מסתובבת בשמלה צהובה", "היא לובשת שמלה.", "She is wearing a dress.", "Lleva un vestido.", "Hi loveshet simla.", "feminine"),
        _Row("נעליים", "נַעֲלַיִם", "na'alayim", "noun", "shoes", "zapatos", "clothes.shoes", "👞", "a pair of brown leather shoes by a door", "un par de zapatos marrones junto a una puerta", "זוג נעלי עור חומות ליד דלת", "הנעליים האלה נוחות.", "These shoes are comfortable.", "Estos zapatos son cómodos.", "Ha-na'alayim ha-ele nokhot.", "feminine plural"),
        _Row("מעיל", "מְעִיל", "me'il", "noun", "coat", "abrigo", "clothes.coat", "🧥", "a man buttoning a long green coat in the wind", "un hombre que se abrocha un abrigo verde con viento", "איש רוכס מעיל ירוק ארוך ברוח", "קח מעיל, קר בחוץ.", "Take a coat, it is cold outside.", "Coge un abrigo, hace frío fuera.", "Kakh me'il, kar ba-khuts.", "masculine"),
        _Row("כובע", "כּוֹבַע", "kova", "noun", "hat", "sombrero; gorro", "clothes.hat", "👒", "a straw sun hat on a wooden chair", "un sombrero de paja en una silla de madera", "כובע קש על כיסא עץ", "שים כובע, יש שמש.", "Put on a hat, it is sunny.", "Ponte un sombrero, hace sol.", "Sim kova, yesh shemesh.", "masculine"),
        _Row("גרביים", "גַּרְבַּיִם", "garbayim", "noun", "socks", "calcetines", "clothes.socks", "🧦", "two feet in striped wool socks", "dos pies con calcetines de lana a rayas", "שתי רגליים בגרבי צמר עם פסים", "איפה הגרביים שלי?", "Where are my socks?", "¿Dónde están mis calcetines?", "Eifo ha-garbayim sheli?", "masculine plural"),
        _Row("חצאית", "חֲצָאִית", "khatsa'it", "noun", "skirt", "falda", "clothes.skirt", "👚", "a burgundy skirt swinging on a stone path", "una falda granate en movimiento sobre un camino de piedra", "חצאית בורדו מתנופפת על שביל אבן", "החצאית במידה שלי.", "The skirt is my size.", "La falda es de mi talla.", "Ha-khatsa'it ba-mida sheli.", "feminine"),
        _Row("סוודר", "סְוֶדֶר", "sveder", "noun", "sweater", "jersey; suéter", "clothes.sweater", "🧶", "an older woman putting on a cream sweater", "una mujer mayor que se pone un jersey crema", "אישה מבוגרת לובשת סוודר בצבע שמנת", "הסוודר הזה חם.", "This sweater is warm.", "Este jersey abriga.", "Ha-sveder ha-ze kham.", "masculine"),
        _Row("חגורה", "חֲגוֹרָה", "khagora", "noun", "belt", "cinturón", "clothes.belt", "🪢", "a brown leather belt with a brass buckle", "un cinturón de cuero marrón con hebilla de latón", "חגורת עור חומה עם אבזם פליז", "אני צריך חגורה.", "I need a belt.", "Necesito un cinturón.", "Ani tsarikh khagora.", "feminine"),
        _Row("משקפיים", "מִשְׁקָפַיִם", "mishkafayim", "noun", "glasses", "gafas", "clothes.glasses", "👓", "round glasses on an open book", "unas gafas redondas sobre un libro abierto", "משקפיים עגולים על ספר פתוח", "איפה המשקפיים שלי?", "Where are my glasses?", "¿Dónde están mis gafas?", "Eifo ha-mishkafayim sheli?", "masculine plural"),
        _Row("תיק", "תִּיק", "tik", "noun", "bag", "bolso; mochila", "clothes.bag", "👜", "a shoulder bag hanging by the front door", "un bolso colgado junto a la puerta de casa", "תיק צד תלוי ליד דלת הכניסה", "התיק שלי כבד.", "My bag is heavy.", "Mi bolso pesa mucho.", "Ha-tik sheli kaved.", "masculine"),
    ),
)

FEELINGS = _category(
    "feelings",
    (
        _Row("שמח", "שָׂמֵחַ", "same'akh", "adjective", "happy", "contento; feliz", "feelings.happy", "😄", "a man laughing with raised arms in a park", "un hombre que ríe con los brazos en alto en un parque", "איש צוחק עם ידיים מורמות בפארק", "אני שמח לראות אותך.", "I am happy to see you.", "Me alegra verte.", "Ani same'akh lir'ot otkha.", "masculine"),
        _Row("עצוב", "עָצוּב", "atsuv", "adjective", "sad", "triste", "feelings.sad", "😢", "a young man with a tear by a rainy window", "un joven con una lágrima junto a una ventana con lluvia", "צעיר עם דמעה ליד חלון גשום", "למה אתה עצוב?", "Why are you sad?", "¿Por qué estás triste?", "Lama ata atsuv?", "masculine"),
        _Row("עייף", "עָיֵף", "ayef", "adjective", "tired", "cansado", "feelings.tired", "🥱", "a man yawning at a kitchen table at night", "un hombre que bosteza de noche en la mesa de la cocina", "איש מפהק ליד שולחן המטבח בלילה", "אני עייף היום.", "I am tired today.", "Hoy estoy cansado.", "Ani ayef ha-yom.", "masculine"),
        _Row("כועס", "כּוֹעֵס", "ko'es", "adjective", "angry", "enfadado", "feelings.angry", "😠", "a frowning man with crossed arms", "un hombre con el ceño fruncido y los brazos cruzados", "איש זועף עם ידיים שלובות", "הוא כועס עליי.", "He is angry with me.", "Está enfadado conmigo.", "Hu ko'es alai.", "masculine"),
        _Row("מפחד", "מְפַחֵד", "mefakhed", "adjective", "afraid", "asustado; con miedo", "feelings.afraid", "😨", "a man startled in a dark corridor", "un hombre asustado en un pasillo oscuro", "איש נבהל במסדרון חשוך", "הוא מפחד מכלבים.", "He is afraid of dogs.", "Le dan miedo los perros.", "Hu mefakhed mi-klavim.", "masculine"),
        _Row("רגוע", "רָגוּעַ", "ragu'a", "adjective", "calm", "tranquilo", "feelings.calm", "😌", "a man breathing slowly on a quiet beach", "un hombre que respira despacio en una playa tranquila", "איש נושם לאט בחוף שקט", "אני רגוע ליד הים.", "I feel calm by the sea.", "Junto al mar estoy tranquilo.", "Ani ragu'a le-yad ha-yam.", "masculine"),
        _Row("מתרגש", "מִתְרַגֵּשׁ", "mitragesh", "adjective", "excited", "emocionado", "feelings.excited", "🤩", "a young man with sparkling eyes before a stage curtain", "un joven con los ojos brillantes ante un telón", "צעיר עם עיניים נוצצות מול מסך במה", "אני מתרגש לפני הפגישה.", "I am excited before the meeting.", "Estoy emocionado antes de la reunión.", "Ani mitragesh lifnei ha-pgisha.", "masculine"),
        _Row("מופתע", "מֻפְתָּע", "mufta", "adjective", "surprised", "sorprendido", "feelings.surprised", "😲", "a man opening a gift with his mouth open", "un hombre que abre un regalo con la boca abierta", "איש פותח מתנה בפה פתוח", "הוא היה מופתע מהמתנה.", "He was surprised by the gift.", "El regalo lo sorprendió.", "Hu haya mufta me-ha-matana.", "masculine"),
        _Row("משועמם", "מְשֻׁעֲמָם", "meshu'amam", "adjective", "bored", "aburrido", "feelings.bored", "😑", "a teenage boy slumped over a table", "un adolescente desplomado sobre una mesa", "נער שרוע על שולחן", "הילד משועמם.", "The boy is bored.", "El niño está aburrido.", "Ha-yeled meshu'amam.", "masculine"),
        _Row("מאוהב", "מְאֹהָב", "me'ohav", "adjective", "in love", "enamorado", "feelings.in_love", "😍", "a man looking tenderly at a woman across a table", "un hombre que mira con ternura a una mujer en una mesa", "איש מביט באהבה באישה מעבר לשולחן", "הוא מאוהב בה.", "He is in love with her.", "Está enamorado de ella.", "Hu me'ohav ba.", "masculine"),
        _Row("גאה", "גֵּאֶה", "ge'e", "adjective", "proud", "orgulloso", "feelings.proud", "🏅", "a father beside his daughter, who holds a medal", "un padre junto a su hija, que sostiene una medalla", "אבא ליד הבת שלו שמחזיקה מדליה", "אני גאה בך.", "I am proud of you.", "Estoy orgulloso de ti.", "Ani ge'e bekha.", "masculine"),
        _Row("בודד", "בּוֹדֵד", "boded", "adjective", "lonely", "solo; solitario", "feelings.lonely", "🪑", "a man alone at the end of a long bench", "un hombre solo al final de un banco largo", "איש לבד בקצה ספסל ארוך", "לפעמים אני מרגיש בודד.", "Sometimes I feel lonely.", "A veces me siento solo.", "Lif'amim ani margish boded.", "masculine"),
    ),
)

COLORS = _category(
    "colors",
    (
        _Row("אדום", "אָדֹם", "adom", "adjective", "red", "rojo", "colors.red", "🔴", "red pomegranates and a red bowl on red cloth", "granadas rojas y un cuenco rojo sobre tela roja", "רימונים אדומים וקערה אדומה על בד אדום", "הרמזור אדום.", "The traffic light is red.", "El semáforo está en rojo.", "Ha-ramzor adom.", "masculine"),
        _Row("כחול", "כָּחֹל", "kakhol", "adjective", "blue", "azul", "colors.blue", "🔵", "a bright blue door in a stone wall", "una puerta azul intenso en un muro de piedra", "דלת כחולה בקיר אבן", "העט כחול.", "The pen is blue.", "El bolígrafo es azul.", "Ha-et kakhol.", "masculine"),
        _Row("ירוק", "יָרֹק", "yarok", "adjective", "green", "verde", "colors.green", "🟢", "green vine leaves and green grapes", "hojas de parra y uvas verdes", "עלי גפן וענבים ירוקים", "התפוח ירוק.", "The apple is green.", "La manzana es verde.", "Ha-tapu'akh yarok.", "masculine"),
        _Row("צהוב", "צָהֹב", "tsahov", "adjective", "yellow", "amarillo", "colors.yellow", "🟡", "a field of yellow sunflowers", "un campo de girasoles amarillos", "שדה חמניות צהובות", "הלימון צהוב.", "The lemon is yellow.", "El limón es amarillo.", "Ha-limon tsahov.", "masculine"),
        _Row("כתום", "כָּתֹם", "katom", "adjective", "orange", "naranja (color)", "colors.orange", "🟠", "orange pumpkins on orange cloth", "calabazas naranjas sobre tela naranja", "דלעות כתומות על בד כתום", "הכובע שלי כתום.", "My hat is orange.", "Mi sombrero es naranja.", "Ha-kova sheli katom.", "masculine"),
        _Row("סגול", "סָגֹל", "sagol", "adjective", "purple", "morado", "colors.purple", "🟣", "rows of purple lavender with a butterfly", "hileras de lavanda morada con una mariposa", "שורות לבנדר סגולות עם פרפר", "הפרח סגול.", "The flower is purple.", "La flor es morada.", "Ha-perakh sagol.", "masculine"),
        _Row("ורוד", "וָרֹד", "varod", "adjective", "pink", "rosa", "colors.pink", "🌸", "pink bougainvillea over a pink wall", "buganvilla rosa sobre una pared rosa", "בוגנוויליה ורודה על קיר ורוד", "הקיר ורוד.", "The wall is pink.", "La pared es rosa.", "Ha-kir varod.", "masculine"),
        _Row("לבן", "לָבָן", "lavan", "adjective", "white", "blanco", "colors.white", "⚪", "a white cat asleep on white linen", "un gato blanco dormido sobre lino blanco", "חתול לבן ישן על בד לבן", "הבית לבן.", "The house is white.", "La casa es blanca.", "Ha-bayit lavan.", "masculine"),
        _Row("שחור", "שָׁחֹר", "shakhor", "adjective", "black", "negro", "colors.black", "⚫", "a black cat on a black piano", "un gato negro sobre un piano negro", "חתול שחור על פסנתר שחור", "החתול שחור.", "The cat is black.", "El gato es negro.", "Ha-khatul shakhor.", "masculine"),
        _Row("אפור", "אָפֹר", "afor", "adjective", "gray", "gris", "colors.gray", "🪨", "smooth gray stones under gray clouds", "piedras grises y lisas bajo nubes grises", "אבנים אפורות וחלקות מתחת לעננים אפורים", "הענן אפור.", "The cloud is gray.", "La nube es gris.", "Ha-anan afor.", "masculine"),
        _Row("חום", "חוּם", "khum", "adjective", "brown", "marrón", "colors.brown", "🟤", "a brown puppy among brown leaves", "un cachorro marrón entre hojas marrones", "גור חום בין עלים חומים", "הכלב חום.", "The dog is brown.", "El perro es marrón.", "Ha-kelev khum.", "masculine"),
        _Row("זהוב", "זָהֹב", "zahov", "adjective", "golden", "dorado", "colors.golden", "🌾", "golden wheat in the last sunlight", "trigo dorado con la última luz del sol", "חיטה זהובה באור השמש האחרון", "האור זהוב בערב.", "The light is golden in the evening.", "Al atardecer la luz es dorada.", "Ha-or zahov ba-erev.", "masculine"),
    ),
)

MARKET = _category(
    "market",
    (
        _Row("עגבנייה", "עַגְבָנִיָּה", "agvaniya", "noun", "tomato", "tomate", "market.tomato", "🍅", "ripe tomatoes, one cut in half", "tomates maduros, uno cortado por la mitad", "עגבניות בשלות, אחת חצויה", "אני רוצה עגבנייה אחת.", "I want one tomato.", "Quiero un tomate.", "Ani rotse agvaniya akhat.", "feminine"),
        _Row("מלפפון", "מְלָפְפוֹן", "melafefon", "noun", "cucumber", "pepino", "market.cucumber", "🥒", "fresh cucumbers, one sliced into rounds", "pepinos frescos, uno cortado en rodajas", "מלפפונים טריים, אחד פרוס", "המלפפון טרי.", "The cucumber is fresh.", "El pepino está fresco.", "Ha-melafefon tari.", "masculine"),
        _Row("תפוז", "תַּפּוּז", "tapuz", "noun", "orange (fruit)", "naranja (fruta)", "market.orange", "🍊", "oranges on a branch, one cut in half", "naranjas en una rama, una cortada por la mitad", "תפוזים על ענף, אחד חצוי", "התפוז מתוק.", "The orange is sweet.", "La naranja está dulce.", "Ha-tapuz matok.", "masculine"),
        _Row("בננה", "בָּנָנָה", "banana", "noun", "banana", "plátano; banana", "market.banana", "🍌", "a bunch of bananas, one half peeled", "un racimo de plátanos, uno a medio pelar", "אשכול בננות, אחת חצי קלופה", "בננה אחת, בבקשה.", "One banana, please.", "Un plátano, por favor.", "Banana akhat, bevakasha.", "feminine"),
        _Row("לימון", "לִימוֹן", "limon", "noun", "lemon", "limón", "market.lemon", "🍋", "bright lemons beside a glass of water", "limones brillantes junto a un vaso de agua", "לימונים ליד כוס מים", "תה עם לימון, בבקשה.", "Tea with lemon, please.", "Un té con limón, por favor.", "Te im limon, bevakasha.", "masculine"),
        _Row("תפוח אדמה", "תַּפּוּחַ אֲדָמָה", "tapu'akh adama", "noun", "potato", "patata; papa", "market.potato", "🥔", "potatoes in a sack, one half peeled", "patatas en un saco, una a medio pelar", "תפוחי אדמה בשק, אחד חצי קלוף", "אני מקלף תפוח אדמה.", "I am peeling a potato.", "Estoy pelando una patata.", "Ani mekalef tapu'akh adama.", "masculine"),
        _Row("בצל", "בָּצָל", "batsal", "noun", "onion", "cebolla", "market.onion", "🧅", "onions, one cut in half to show its rings", "cebollas, una cortada para ver sus aros", "בצלים, אחד חצוי ורואים את הטבעות", "בלי בצל, בבקשה.", "No onion, please.", "Sin cebolla, por favor.", "Bli batsal, bevakasha.", "masculine"),
        _Row("עוף", "עוֹף", "of", "noun", "chicken", "pollo", "market.chicken", "🍗", "a golden roast chicken with herbs", "un pollo asado dorado con hierbas", "עוף צלוי וזהוב עם עשבי תיבול", "אני אוכל עוף.", "I eat chicken.", "Como pollo.", "Ani okhel of.", "masculine"),
        _Row("דג", "דָּג", "dag", "noun", "fish", "pescado; pez", "market.fish", "🐟", "a fresh silver fish on ice with lemon", "un pescado plateado y fresco sobre hielo con limón", "דג כסוף וטרי על קרח עם לימון", "הדג טרי.", "The fish is fresh.", "El pescado está fresco.", "Ha-dag tari.", "masculine"),
        _Row("אורז", "אֹרֶז", "orez", "noun", "rice", "arroz", "market.rice", "🍚", "a steaming bowl of white rice", "un cuenco humeante de arroz blanco", "קערת אורז לבן ומהביל", "האורז מוכן.", "The rice is ready.", "El arroz está listo.", "Ha-orez mukhan.", "masculine"),
        _Row("מלח", "מֶלַח", "melakh", "noun", "salt", "sal", "market.salt", "🧂", "a hand sprinkling salt over a glass bowl", "una mano que espolvorea sal sobre un cuenco de cristal", "יד מפזרת מלח מעל קערת זכוכית", "אפשר מלח, בבקשה?", "Can I have some salt, please?", "¿Me pasas la sal, por favor?", "Efshar melakh, bevakasha?", "masculine"),
        _Row("דבש", "דְּבַשׁ", "dvash", "noun", "honey", "miel", "market.honey", "🍯", "honey dripping from a wooden dipper", "miel que cae de un cucharón de madera", "דבש נוטף ממקל עץ", "הדבש מתוק.", "The honey is sweet.", "La miel está dulce.", "Ha-dvash matok.", "masculine"),
    ),
)

EVERYDAY_EXPANSION_ENTRIES: tuple[dict[str, Any], ...] = BODY + CLOTHES + FEELINGS + COLORS + MARKET
