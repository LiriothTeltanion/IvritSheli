# Ivrit Sheli 2.14.0 — A Painted World

- **Current published source release:** `2.14.0` / annotated tag `v2.14.0` and GitHub Release, 2026-12-29.
- Hosted staging in Frankfurt served `ea3c1c2` on 2026-12-28 and 2026-12-29, the same product as this release. The commits
  after it change the README, documentation and release labels only.
- Still open: review of the Hebrew text by a native speaker, the first real learner, a real microphone, a screen reader
  and an iPhone.

## 2026-12-28 · Letters, honest answers and a reachable chest

- Vitest passed 1,348 tests across 76 files, and TypeScript is clean. The backend passed 536 tests with the live PostgreSQL
  test skipped locally; Ruff and strict MyPy are clean. A timing test of the speech worker failed once while another
  program used the whole processor, and passed on its own.
- One daily practice opens the chest in every mode and at 5, 10, 25 and 45 minutes, on speaking and on sentence days,
  with one mistake included.
- A walk through every section as a new learner, at 390 and 1,440 CSS pixels, found the wrong Hebrew, invented figures and
  dead ends listed in the changelog. The alphabet has no axe violations in English, Spanish and Hebrew, in both themes.
- Stroke paths cover at least 98.5% of each of the 54 letter shapes.

## 2026-12-28 · A clip for every word

- All 300 words have a silent clip and a painting in two sizes. The last 65 clips were reviewed on contact sheets, before
  and after encoding. Clips where an object changed were cut before that moment, or made again: a clock that stopped
  showing three, a card that changed color, a tape that lost its shape, a stamp in the wrong place and a hand that hid
  the subject.
- Vitest passed 1,325 tests across 74 files, and TypeScript is clean. The server code did not change.

## 2026-12-28 · Six additional vocabulary clips

- The vocabulary now has 235 silent clips and 300 paintings in two sizes. Fourteen candidate takes were reviewed
  on contact sheets. Six were selected, one per word. The message icon changed shape or position in both takes,
  so that card keeps its painted effect.
- All six new AV1 files decoded to the end at 720 × 540 and 24 fps. A local browser fixture loaded the real
  vocabulary component in English, Spanish and Hebrew at 390 and 1,280 CSS pixels. It checked playback, translated
  descriptions, key and touch replay, reduced motion, and fallback paintings with video requests blocked.
- Frontend type checking and the production build passed. Vitest passed 1,325 tests across 74 files.
  The backend passed 510 tests locally with the separate PostgreSQL integration test skipped.
- The prior staging check covered the public landing page in all three languages, desktop and mobile.
  PostgreSQL was ready with 300 dictionary entries. The read-only demo returned a delayed review before 06:00 UTC.

## Executed local gate — 2026-12-27 (painted words, profile, avatar studio)

- Frontend: `npx tsc -b` 0 errors; `npx vitest run` 1,325 passed across 74 files; Playwright against the served build
  with CSP active: 75 passed / 46 intentional scoped skips / 0 failures on phone, tablet and desktop.
- Backend: 509 passed, 1 skipped (PostgreSQL integration needs credentials and runs in CI); Ruff and strict MyPy passed.
- Pictures: the 300 paintings and the first 229 clips were reviewed on contact sheets; clips that changed a digit or lost an object were
  left out, and those words move inside the picture instead.
- README images were captured from a clean commit with the synthetic demo learner and viewed at full size.

## Earlier releases

| Version | Date | Automated tests recorded at the time |
|---|---|---|
| 2.13.0 | 2026-10-18 | 875 frontend, 429 backend |
| 2.11.0 | 2026-08-14 | 705 frontend, 315 backend |
| 2.10.0 | 2026-08-13 | 1,047 automated passes in total |
| 2.4.0 | 2026-07-21 | 151 backend, 62 frontend |

Each figure belongs to its own version. The full record of a release stays with its Git tag.
