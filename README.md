<div align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/brand/wordmark-nocturne.svg">
    <img src="assets/brand/wordmark-nocturne-animated.svg" alt="Ivrit Sheli wordmark: Hebrew square letterforms under a cyan stroke, beside the Hebrew word sheli in coral handwriting" width="620" />
  </picture>

  <h1>Ivrit Sheli 2.14.0 — Living Hebrew for every day</h1>
  <p><strong>Learn the Hebrew people meet in everyday life in Israel, in English, Spanish or Hebrew.</strong></p>
  <p>
    <a href="https://ivrit-sheli.onrender.com/?lang=en"><strong>Try it in English</strong></a> ·
    <a href="https://ivrit-sheli.onrender.com/?lang=es" lang="es"><strong>Probar en español</strong></a> ·
    <a href="https://ivrit-sheli.onrender.com/?lang=he" lang="he" dir="rtl"><strong>להתנסות בעברית</strong></a>
  </p>
  <p><em>No account needed for the demo. The free server sleeps when idle, so the first visit can take up to a minute.</em></p>
</div>

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/showcase/words-still-2.14.0.webp">
    <img src="assets/readme/showcase/words-in-motion-2.14.0.webp" width="900" alt="Nine moving paintings with their Hebrew words: wind bends an olive tree, a woman listens to music, a sunbird turns on a branch, two friends talk, coffee steams, a cat looks up, a girl holds a kite, two people wave hello and a stream runs over stones." />
  </picture>
</p>

Every one of the **300 words** has its own painting of daily life in Israel. Point at it, touch it or press a key and it
moves in a short, silent clip. If a clip cannot play, the painting moves with effects of its own.
Movement ends within five seconds, and reduced motion keeps every picture still.

## What a learner can do

| | |
|---|---|
| **Practise every day** | Each lesson mixes the words that are due with new ones, chosen by level, goals and minutes. Exercises cover meaning, listening, speaking, spelling, dictation and whole sentences. |
| **Write and speak** | An on-screen Hebrew keyboard with all 27 letter shapes, a feedback line that shows which letters belong, and speaking practice that asks for the word from memory. |
| **Meet the alphabet** | 22 letters and 5 final forms, with their sound, a real word and a duel between letters that look alike. |
| **Look anything up** | A linked dictionary in three languages, opened by topic or by search, with or without vowel points. |
| **Work at their own level** | Guided, Explorer and Deep Dive change how much is explained. Vowel points and transliteration can stay, fade or go. |

## Today

<p align="center">
  <img src="assets/readme/proof/2.14.0/today-desktop-dark-en.webp" width="100%" alt="English dark-theme Today dashboard: a greeting beside a painting of poppies on green hills for the word teva, nature, and cards for a 14-day streak, level 22 and accuracy." />
</p>

Today gives one clear next step. Below it are three goals sized by the learner's own minutes and counted from real
answers, and one idea for using Hebrew away from the screen.

<p align="center">
  <img src="assets/readme/showcase/goals-2.14.0.webp" width="100%" alt="Three goals for the day with painted pictures and progress bars, two of them done, beside the idea of playing a Hebrew song and catching two known words." />
</p>

## A profile that grows with practice

<p align="center">
  <img src="assets/readme/showcase/profile-2.14.0.webp" width="100%" alt="Learner profile over a painted desert: a portrait in a pomegranate frame with a level 22 medal, the phrase kol hakavod, and totals for streak, experience, words in progress, words mastered and milestones." />
</p>

- **100 levels**, and a level from 0 to 10 for each word.
- A **day streak** on a five-week calendar, and progress for all 300 words by topic.
- **90 picture frames**, **40 everyday Hebrew phrases**, **22 painted scenes**, **100 profile styles** and **131 avatar extras** (hats, garlands, stickers, lights and places) to unlock. They depend on practice only and cannot be bought.
- **24 painted trophies** won word by word: each level that any word gains is one step closer to the next.
- **A chest for the day** when its three goals are done, and a big one every seventh time. A day off never sets a learner back.

<p align="center">
  <img src="assets/readme/showcase/trophies-2.14.0.webp" width="100%" alt="Trophy room: 333 word steps and a bar towards the next trophy, over twelve painted trophies already won, from an olive cup to a silver dove, and the dark shapes of the ones still to win." />
</p>

### Your own face

<p align="center">
  <img src="assets/readme/showcase/avatar-2.14.0.webp" width="100%" alt="Avatar studio: a smiling painted character in a red knitted hat, with a wreath of anemones behind, a ruby pomegranate trophy and a coffee sticker, next to twelve garlands and the level that opens each one." />
</p>

Pick one of 48 painted portraits or build one from painted faces, hair, clothes, hats and places. The browser stacks and
recolours the pieces and saves a 19-character code, so **no photo is ever uploaded**.
See [how it works](frontend/src/avatarMaker.ts).

## One app, three languages

<table>
  <tr>
    <td width="64%"><img src="assets/readme/proof/2.14.0/today-desktop-dark-he.webp" width="100%" alt="Hebrew right-to-left Today dashboard with mirrored navigation and the same painted word." /></td>
    <td width="36%" rowspan="2"><img src="assets/readme/proof/2.14.0/today-phone-light-en.webp" width="100%" alt="English light-theme phone view of Today with the lesson button, the painted word and five named tabs." /></td>
  </tr>
  <tr>
    <td><img src="assets/readme/proof/2.14.0/alphabet-desktop-light-en.webp" width="100%" alt="English light-theme Alphabet room under a painting of a hand writing, with the seven learning tabs and the Hebrew alphabet studio." /></td>
  </tr>
</table>

Hebrew is a real right-to-left layout, not a mirrored picture. Light and dark themes, keyboard use, visible focus and
reduced motion are checked in the browser tests with axe.

<p align="center">
  <img src="assets/readme/proof/2.14.0/dictionary-desktop-dark-en.webp" width="100%" alt="English dark-theme dictionary: painted topic cards such as Greetings, Family, Transport and Health, each with the learner's progress." />
</p>

<details>
<summary><strong>Play the eleven-second tour</strong></summary>
<p align="center">
  <img src="assets/readme/proof/2.14.0/ivrit-sheli-tour.gif" width="960" alt="Eleven-second tour that plays once: Today, the painted dictionary, the learner profile, the goals for the day and the Hebrew layout." />
</p>
</details>

All pictures were captured on December 27, 2026 with the demo's sample learner. Hashes and sizes are in the
[visual-proof manifest](assets/readme/proof/2.14.0/manifest.json).

## How it is built

<p align="center">
  <img src="assets/readme/architecture.svg" width="100%" alt="Architecture: a React progressive web app talks to a FastAPI service, which stores learner state in SQLite on a device or PostgreSQL in the cloud." />
</p>

- **Frontend:** React 19, TypeScript and Vite. Plain CSS with logical properties, so one stylesheet serves both directions.
- **Backend:** FastAPI and Python. A deterministic learning engine picks the day's words; spaced repetition sets review dates.
- **Storage:** SQLite on a device, PostgreSQL 17 in the cloud, with row-level security and a restricted runtime role.
- **Privacy:** learning works without an account. Google sign-in asks only for identity. A learner can export or delete everything.
- **Tests:** 1,835 automated tests (510 on the server, 1,325 in the interface) plus browser journeys on phone, tablet and
  desktop with accessibility checks. They run on every change; the [test report](TEST_REPORT.md) records each gate.

A few places to start reading: the [daily lesson](backend/src/ivrit_sheli/practice_catalog.py), the
[levels and rewards](backend/src/ivrit_sheli/gamification.py), the [moving pictures](frontend/src/visuals/paintedMotion.ts)
and the [answer checks](frontend/src/practiceAnswers.ts).

## Status

- **This source is the private candidate 2.14.0.**
- **Latest published release:** [v2.13.0](https://github.com/LiriothTeltanion/IvritSheli/releases/tag/v2.13.0), November 3, 2026.
- **Demo:** [ivrit-sheli.onrender.com](https://ivrit-sheli.onrender.com) is verified staging for a private pilot, not production.
  It is redeployed by hand, and [`/version`](https://ivrit-sheli.onrender.com/version) reports the commit it runs.
- **Still open:** review of the Hebrew text by a native speaker, and the first real learner. Speaking practice was tested
  without a real microphone.

## Easiest Windows start ✨

Download the repository and open `START_IVRIT_SHELI.bat`. It works offline and keeps everything on your computer.
The [installation guide](docs/INSTALL.md) explains each step.

[Architecture](docs/ARCHITECTURE.md) · [Visual guide](docs/VISUAL_BIBLE.md) · [Deployment](docs/DEPLOYMENT.md) ·
[Privacy](PRIVACY.md) · [Test report](TEST_REPORT.md) · [Changelog](CHANGELOG.md) · [Art history](docs/ART_AND_UI_EVOLUTION.md)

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
