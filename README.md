<div align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/brand/wordmark-nocturne.svg">
    <img src="assets/brand/wordmark-nocturne-animated.svg" alt="Ivrit Sheli wordmark: Hebrew square letterforms under a cyan stroke, beside the Hebrew word sheli in coral handwriting" width="620" />
  </picture>

  <h1>Ivrit Sheli 2.14.0 — Living Hebrew for every day</h1>
  <p><strong>A web app that teaches the Hebrew of everyday life in Israel, from English, Spanish or Hebrew.<br />300 painted words that move, one short lesson a day, on a phone or a computer.</strong></p>
  <p>
    <a href="https://ivrit-sheli.onrender.com/?lang=en"><strong>Try it in English</strong></a> ·
    <a href="https://ivrit-sheli.onrender.com/?lang=es" lang="es"><strong>Probar en español</strong></a> ·
    <a href="https://ivrit-sheli.onrender.com/?lang=he" lang="he" dir="rtl"><strong>להתנסות בעברית</strong></a>
  </p>
  <p><em>No account needed for the demo. The free server sleeps when idle, so the first visit can take up to a minute.</em></p>
  <p>
    <a href="#a-lesson-step-by-step">Lessons</a> ·
    <a href="#25-themes-12-words-each">Words</a> ·
    <a href="#the-alphabet-stroke-by-stroke">Alphabet</a> ·
    <a href="#reasons-to-come-back-tomorrow">Rewards</a> ·
    <a href="#picture-dictionary">Picture dictionary</a> ·
    <a href="#inside-a-lesson">Inside a lesson</a> ·
    <a href="#how-the-learning-works">Learning design</a> ·
    <a href="#architecture">Architecture</a> ·
    <a href="#run-it-locally">Run it</a> ·
    <a href="#tests">Tests</a>
  </p>
</div>

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/showcase/word-clips-still-2.14.0.webp">
    <img src="assets/readme/motion/word-clips-2.14.0.webp" width="100%" alt="Twelve moving paintings with their Hebrew and English words: sea, dress, key, excited, egg, train, eye, neighborhood, dog, restaurant, umbrella and hair. A wave rolls, a yellow dress spins, a key turns and a red train pulls in." />
  </picture>
</p>

<p align="center">Built by <strong>Kevin Cusnir</strong> with React, TypeScript, FastAPI and Python.</p>

Each of the **300 words** has its own painting and its own silent clip. Point at a picture, touch it or press a key and it
plays. With reduced motion on, every picture stays still.

This page teaches too: **each banner below is one word from the app**, written in print and by hand.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/banners/lesson-still.webp">
    <img src="assets/readme/banners/lesson.webp" width="100%" alt="Animated banner. The Hebrew word ללמוד, lilmod, which means to learn or to study, is written in print and by hand beside an open notebook under a warm lamp." />
  </picture>
</p>

## A lesson, step by step

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/motion/lesson-still-2.14.0.webp">
    <img src="assets/readme/motion/lesson-2.14.0.webp" width="100%" alt="Recording of a lesson: the word shalom with its picture, sound and sentence, then its meaning typed from memory, a choice between four words where a mistake costs nothing, a missing word written in Hebrew, and a word written by ear. Paper confetti falls when a reward arrives." />
  </picture>
</p>

Meet the word in a picture and a sentence. Then recall it, write it, hear it and say it.

<table>
  <tr>
    <td width="50%" valign="top"><img src="assets/readme/showcase/lesson-write-2.14.0.webp" width="100%" alt="Writing step: two cups of coffee, the on-screen Hebrew keyboard, and an answer whose first four letters are marked right and whose last one is marked wrong." /></td>
    <td width="50%" valign="top"><img src="assets/readme/showcase/lesson-listen-2.14.0.webp" width="100%" alt="Listening step: a play button, the question What did you hear, the Hebrew keyboard, and an answer with two letters right and one wrong." /></td>
  </tr>
  <tr>
    <td align="center"><strong>Write it.</strong> Each letter is checked, so a near miss teaches something.</td>
    <td align="center"><strong>Hear it.</strong> Dictation, with no hearts to lose.</td>
  </tr>
</table>

## Inside a lesson

Choose **thank you** for **<span lang="he" dir="rtl">תּוֹדָה</span>** (*toda*) and the lesson gives you a longer phrase,
**<span lang="he" dir="rtl">תּוֹדָה רַבָּה</span>** (*thank you very much*). To work on a single letter, open
**Words → Alphabet** and follow the numbered strokes.

<table>
  <tr>
    <td width="64%" valign="top">
      <a href="assets/readme/showcase/2027-01-01/today-en.webp"><img src="assets/readme/showcase/2027-01-01/today-en.webp" width="100%" alt="The Today screen offers a first lesson beside a painting of a family in a park and the Hebrew word for park." /></a>
      <br />
      <a href="assets/readme/showcase/2027-01-01/alphabet-en.webp"><img src="assets/readme/showcase/2027-01-01/alphabet-en.webp" width="100%" alt="The alphabet studio shows alef in print and handwriting, a three-stroke guide and an example word meaning father." /></a>
    </td>
    <td width="36%" valign="top">
      <a href="assets/readme/showcase/2027-01-01/practice-en.webp"><img src="assets/readme/showcase/2027-01-01/practice-en.webp" width="100%" alt="Mobile lesson after choosing thank you for toda. A correct answer reveals the phrase toda raba and its English meaning." /></a>
    </td>
  </tr>
</table>

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/banners/themes-still.webp">
    <img src="assets/readme/banners/themes.webp" width="100%" alt="Animated banner. The Hebrew word ספרייה, sifriya, which means library, is written in print and by hand beside a reader among the shelves of a library." />
  </picture>
</p>

## 25 themes, 12 words each

<p align="center">
  <img src="assets/readme/showcase/themes-2.14.0.webp" width="100%" alt="Ten of the dictionary themes as painted cards with progress bars: weather, nature, actions, communication, work, bureaucracy, getting by, housing, politeness and services." />
</p>

<p align="center">
  <img src="assets/readme/showcase/colors-2.14.0.webp" width="100%" alt="The Colors theme open, with twelve painted words in Hebrew and English: red pomegranates, a blue door, green grapes, a yellow sunflower, orange pumpkins, a purple butterfly and six more." />
</p>

The dictionary opens by theme or by search, in three languages, with or without vowel points.

## Picture dictionary

At the market, **<span lang="he" dir="rtl">עגבנייה</span>** means *tomato*. Open the red tomatoes in
**Words → Dictionary → At the market** to hear the word and see how to use it.

<a href="assets/readme/showcase/2027-01-01/words-en.webp"><img src="assets/readme/showcase/2027-01-01/words-en.webp" width="100%" alt="Twelve illustrated market words in Hebrew and English, from tomatoes and cucumbers to salt and honey." /></a>

*Select any of the four new screenshots for the full view. Captured on January 1, 2027, from Ivrit Sheli 2.14.0 in English with a local sample learner and a simulated phone viewport.*

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/banners/alphabet-still.webp">
    <img src="assets/readme/banners/alphabet.webp" width="100%" alt="Animated banner. The Hebrew word לכתוב, likhtov, which means to write, is written in print and by hand beside a hand writing with a fountain pen." />
  </picture>
</p>

## The alphabet, stroke by stroke

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/motion/alphabet-still-2.14.0.webp">
    <img src="assets/readme/motion/alphabet-2.14.0.webp" width="100%" alt="Recording of the alphabet studio on the letter shin: a pen draws its three strokes in order, then the handwritten form in one stroke, and at last the pointer traces the letter and the app answers That is how it is written." />
  </picture>
</p>

22 letters and 5 final forms, in print and in handwriting. A pen uncovers the real letter stroke by stroke, and then the
learner **traces it with a finger**: each stroke is checked for its shape and its direction.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/banners/languages-still.webp">
    <img src="assets/readme/banners/languages.webp" width="100%" alt="Animated banner. The Hebrew word לדבר, ledaber, which means to speak or to talk, is written in print and by hand beside two people talking at a café." />
  </picture>
</p>

## Made for the phone, in three languages

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/motion/languages-still-2.14.0.webp">
    <img src="assets/readme/motion/languages-2.14.0.webp" width="100%" alt="Recording of the Today page as the language changes from English to Spanish and to Hebrew. In Hebrew the whole page turns around and the navigation moves to the right." />
  </picture>
</p>

<p align="center">
  <img src="assets/readme/showcase/phones-2.14.0.webp" width="100%" alt="Three phone screens. Spanish, dark theme: choose the Hebrew for how much does this cost. English, light theme: say Jerusalem from memory. Hebrew, right to left: market words such as orange, banana, lemon and onion." />
</p>

Hebrew is a real right-to-left layout: navigation, cards and progress bars all change side.

<p align="center">
  <img src="assets/readme/showcase/hebrew-profile-2.14.0.webp" width="100%" alt="The learner profile in Hebrew with the navigation on the right: a portrait in a pomegranate frame, level 22 of 100, a field of red anemones, and totals for streak, experience and words." />
</p>

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/banners/tomorrow-still.webp">
    <img src="assets/readme/banners/tomorrow.webp" width="100%" alt="Animated banner. The Hebrew word מחר, makhar, which means tomorrow, is written in print and by hand beside a calendar page turning to the next day." />
  </picture>
</p>

## Reasons to come back tomorrow

<p align="center">
  <img src="assets/readme/showcase/goals-2-2.14.0.webp" width="100%" alt="Goals for today, all done: answer 4 exercises, get 2 different words right and build a sentence. A carved chest is open and full of gold, with six of seven gems filled, beside children in a playground and an idea for real life." />
</p>

<p align="center">
  <img src="assets/readme/showcase/trophies-2-2.14.0.webp" width="100%" alt="Trophy room with twelve painted trophies won, from an olive cup to a dove of peace, and the dark shapes of the twelve still to win." />
</p>

- **100 levels** for the learner, and a level from 0 to 10 for every word.
- **Three goals a day**, sized by the minutes the learner chose, and a chest when they are done. One daily practice is enough. Every seventh chest is a big one.
- **24 trophies** won by making words grow, plus **90 picture frames**, **40 Hebrew phrases**, **22 painted scenes**, **100 profile styles** and **131 avatar extras**. All of them come from practice; none can be bought.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/banners/avatar-still.webp">
    <img src="assets/readme/banners/avatar.webp" width="100%" alt="Animated banner. The Hebrew word כובע, kova, which means hat, is written in print and by hand beside a straw hat in the sun." />
  </picture>
</p>

## A face of your own

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/motion/avatar-maker-still-2.14.0.webp">
    <img src="assets/readme/motion/avatar-maker-2.14.0.webp" width="100%" alt="Recording of the avatar maker: the face, the hair, the glasses and the clothes of one character change, and then the Surprise me button makes four new people." />
  </picture>
</p>

<p align="center">
  <img src="assets/readme/showcase/avatar-3-2.14.0.webp" width="100%" alt="Twelve characters made in the avatar studio, among them a student in a kippah and round glasses, a woman with a flower crown, a doctor, a wizard, a pirate in armour and a king." />
</p>

Pick one of 48 painted portraits or build one from painted faces, hair, clothes, hats and places. It is saved as a short
code, so **no photo is ever uploaded**.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/banners/learning-still.webp">
    <img src="assets/readme/banners/learning.webp" width="100%" alt="Animated banner. The Hebrew word להבין, lehavin, which means to understand, is written in print and by hand beside a student who has just understood his book." />
  </picture>
</p>

## How the learning works

1. **Choose the words.** The server mixes words that are due for review with new ones, by level, goals and minutes.
2. **Practise in eight short steps.** Meet, recall, choose, write, listen, speak, reflect and sum up.
3. **Schedule the next review.** Spaced repetition (FSRS) brings a word back sooner after a mistake and later after a success.
4. **Give the right amount of help.** Guided, Explorer and Deep Dive change how much is explained. Vowel points and transliteration can stay, fade or go.

The rules are deterministic and run on the server, so the same answers always lead to the same plan.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/banners/architecture-still.webp">
    <img src="assets/readme/banners/architecture.webp" width="100%" alt="Animated banner. The Hebrew word פרויקט, proyekt, which means project, is written in print and by hand beside four hands joining the pieces of a puzzle." />
  </picture>
</p>

## Architecture

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/architecture-2.14.0.svg">
    <img src="assets/readme/architecture-animated-2.14.0.svg" width="100%" alt="Architecture: a React web app sends answers to a FastAPI server and receives lessons and progress. The server stores them in SQLite on a computer or PostgreSQL 17 in the cloud." />
  </picture>
</p>

- **Frontend:** React 19, TypeScript and Vite. Plain CSS with logical properties, so one stylesheet serves both directions.
- **Backend:** FastAPI and Python, with the learning rules kept apart from the web layer.
- **Storage:** SQLite on a device; PostgreSQL 17 in the cloud, with row-level security and a restricted runtime role.
- **Accounts:** a name, an avatar and an optional PIN are enough, or Google. One device keeps up to 12 profiles.
- **Privacy:** no email address and no password are stored. Google sign-in asks only for identity. A learner can export or delete everything.

Good places to start reading: the [daily lesson](backend/src/ivrit_sheli/practice_catalog.py), the
[levels and rewards](backend/src/ivrit_sheli/gamification.py), the [moving pictures](frontend/src/visuals/paintedMotion.ts),
the [answer checks](frontend/src/practiceAnswers.ts) and the [avatar maker](frontend/src/avatarMaker.ts).

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/banners/run-still.webp">
    <img src="assets/readme/banners/run.webp" width="100%" alt="Animated banner. The Hebrew word מפתח, mafteakh, which means key, is written in print and by hand beside a hand turning a key in a blue door." />
  </picture>
</p>

## Run it locally

**Windows:** download the repository and open `START_IVRIT_SHELI.bat`. It needs Python 3.10+ and Node.js 20.19+, prepares
the rest on the first run, and keeps the learner's data on the computer.

**Docker:**

```bash
docker compose up --build --wait
```

Then open `http://127.0.0.1:8000`. The [installation guide](docs/INSTALL.md) covers development with hot reload.

## Tests

**1,884 automated tests**: 536 on the server and 1,348 in the interface. Browser journeys on phone, tablet and desktop
also check accessibility with axe. They run on every change, and the [test report](TEST_REPORT.md) records each gate.

```bash
python -m pytest backend/tests -q
cd frontend && npm run test:run && npm run test:e2e
```

## Status

- **2.14.0 is a published source release**, December 29, 2026, with a reproducible ZIP and its SHA-256 digest.
- **Latest published release:** [v2.14.0](https://github.com/LiriothTeltanion/IvritSheli/releases/tag/v2.14.0).
- **Demo:** [ivrit-sheli.onrender.com](https://ivrit-sheli.onrender.com) is verified staging for a private pilot, not production.
  It is redeployed by hand, and [`/version`](https://ivrit-sheli.onrender.com/version) reports the commit it runs.
- **Still open:** review of the Hebrew text by a native speaker, and the first real learner. Speaking practice was tested
  without a real microphone.

## About the pictures

The four screenshots in *Picture dictionary* and *Inside a lesson* come from [source revision 538db78190](https://github.com/LiriothTeltanion/IvritSheli/commit/538db78190).
The local FastAPI server served the built app with its eight starter items and 300 dictionary entries.
The screenshots show desktop and mobile layouts in a browser. The progress belongs to the sample learner.

The original tour uses real captures of the app with sample learners, taken on December 28, 2026. The recordings show a
pointer that was added to follow the clicks, and most of them run a little faster than life. The first picture joins twelve of the
app's own clips, and the phones are three captures side by side. The banners are drawn from the same clips and the app's
dictionary by [`build_readme_banners.mjs`](scripts/build_readme_banners.mjs).

An earlier set is kept with its hashes and sizes in the [visual-proof manifest](assets/readme/proof/2.14.0/manifest.json):
[Today, English](assets/readme/proof/2.14.0/today-desktop-dark-en.webp) ·
[Today, Hebrew](assets/readme/proof/2.14.0/today-desktop-dark-he.webp) ·
[Today, phone](assets/readme/proof/2.14.0/today-phone-light-en.webp) ·
[Alphabet](assets/readme/proof/2.14.0/alphabet-desktop-light-en.webp) ·
[Dictionary](assets/readme/proof/2.14.0/dictionary-desktop-dark-en.webp) ·
[eleven-second tour](assets/readme/proof/2.14.0/ivrit-sheli-tour.gif).

### The set from December 27, 2026

These pictures show the sample learner of the read-only demo, captured from the local 2.14.0 build.

<p align="center">
  <img src="assets/readme/proof/2.14.0/today-desktop-dark-en.webp" width="100%" alt="English dark-theme Today dashboard: a greeting beside a painting of poppies on green hills for the word teva, nature, and cards for a 14-day streak, level 22 and accuracy." />
</p>

<table>
  <tr>
    <td width="64%"><img src="assets/readme/proof/2.14.0/today-desktop-dark-he.webp" width="100%" alt="Hebrew right-to-left Today dashboard with mirrored navigation and the same painted word." /></td>
    <td width="36%" rowspan="2"><img src="assets/readme/proof/2.14.0/today-phone-light-en.webp" width="100%" alt="English light-theme phone view of Today with the lesson button, the painted word and five named tabs." /></td>
  </tr>
  <tr>
    <td><img src="assets/readme/proof/2.14.0/alphabet-desktop-light-en.webp" width="100%" alt="English light-theme Alphabet room under a painting of a hand writing, with the seven learning tabs and the Hebrew alphabet studio." /></td>
  </tr>
</table>

<p align="center">
  <img src="assets/readme/proof/2.14.0/dictionary-desktop-dark-en.webp" width="100%" alt="English dark-theme dictionary: painted topic cards such as Greetings, Family, Transport and Health, each with the learner's progress." />
</p>

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/proof/2.14.0/today-desktop-dark-en.webp">
    <img src="assets/readme/proof/2.14.0/ivrit-sheli-tour.gif" width="100%" alt="Eleven-second tour that plays once: Today, the painted dictionary, the learner profile, the goals for the day and the Hebrew layout." />
  </picture>
</p>

[Architecture](docs/ARCHITECTURE.md) · [Visual guide](docs/VISUAL_BIBLE.md) · [Deployment](docs/DEPLOYMENT.md) ·
[Privacy](PRIVACY.md) · [Changelog](CHANGELOG.md) · [Test report](TEST_REPORT.md)

## Author and license

Built by **Kevin Cusnir / [Lirioth Teltanion](https://github.com/LiriothTeltanion)**.
Built with AI-assisted tooling; I reviewed, tested and can explain every change.
Released under the [MIT License](LICENSE).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/readme/kc-lt-signature-v3b-on-dark.svg">
    <img src="./assets/readme/kc-lt-signature-v3b-on-light.svg" width="160" alt="Kevin Cusnir / Lirioth Teltanion signature">
  </picture>
</p>
