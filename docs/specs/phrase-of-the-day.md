# Phrase of the day — spec

Status: implemented (data model, curated loader, offline selector, unit
tests and the Today-screen card in EN/ES/HE, with a Playwright check on
the mobile-390 project).
Issue: #110.

## User story

As a learner, I open the Today screen and see one short Hebrew sentence
from everyday public language, with a five-word glossary in English and
Spanish, so practice connects to the Hebrew I actually read in Israel.

## Source decision (licence and attribution)

**Hand-curated starter list, not a scraped feed.** News headlines are
copyrighted text and public feeds rarely grant a clear reuse licence, so
v1 ships short, common everyday sentences curated by the project (the
kind of sentence a headline or street sign uses), each labelled
`source: "curated"`. No headline is copied and none is invented as news.
A future feed integration must record the feed's terms, licence and
attribution format here before any headline text is stored or shown.

## Inputs and outputs

- Input: the learner's local date; optionally the last cached phrase.
- Output: one `PhraseOfTheDay` — Hebrew sentence, transliteration-free
  five-entry glossary (`he`, `en`, `es` per entry), and its source label.
- Selection is deterministic by calendar day: everyone sees the same
  phrase on the same day, and it rotates through the curated list.
- The card sits on Today directly after Daily goals
  (`PhraseOfTheDayCard` in `TodayDashboard`), with seven interface keys
  (`phraseOfTheDayEyebrow`, `phraseOfTheDayTitle`,
  `phraseOfTheDayGlossary`, `phraseOfTheDaySource`,
  `phraseOfTheDayCached`, `phraseOfTheDayListen`,
  `phraseOfTheDayVoiceUnavailable`) in each of EN, ES and HE. A Hebrew interface
  shows both the English and Spanish glossary meanings, each labelled
  with its own `lang`.
- `selectPhraseOfTheDay` is a pure selector: date, raw cached value and
  offline flag go in, the phrase and whether it came from cache come
  out. It touches no storage, network or clock, so every branch is
  unit-testable.

## Accessibility

- The Hebrew sentence renders with `lang="he"` and `dir="rtl"`; glossary
  entries keep Hebrew RTL with EN/ES in the interface language direction.
- Screen readers announce the phrase as Hebrew, not as interface text.
- No animation is required to read it; reduced-motion shows it statically.
- A 44px listen button speaks the sentence with the device Hebrew voice
  (`he-IL`, the learner's stored voice style and speed). When the browser
  has no speech synthesis, the card says so plainly instead of failing
  silently. The curated rotation holds 28 phrases, four weeks without a
  repeat.
- The card is reachable and readable at mobile widths without overflow.

## Privacy and offline behaviour

- No tracking, no network request, no account data: the curated list is
  bundled with the app.
- The last shown phrase is cached locally (`ivrit-sheli:phrase-of-the-day`)
  so offline mode shows the last cached phrase instead of an empty card.

## Error and empty states

- Empty curated list: the card is omitted entirely, never a placeholder
  sentence presented as real.
- Corrupt or stale cache: ignored; today's deterministic phrase is used.
- Glossary invariant: exactly five entries per phrase, enforced by tests.

## Acceptance tests

1. A phrase is selected deterministically for a given date.
2. Every curated phrase has exactly five glossary entries with EN and ES.
3. The Hebrew sentence is non-empty and contains Hebrew characters.
4. Offline cache round-trips the last phrase and rejects corrupt data.
5. Today card renders RTL with `lang="he"` in EN/ES/HE, verified by a
   Playwright check on the mobile-390 project
   (`frontend/e2e/phrase-of-the-day.spec.ts`), plus component tests for
   the five-entry glossary, the offline cache and corrupt-cache fallback.

## Non-goals

No scraping, no live news, no personalization, no streak or scoring
changes, and no machine translation of headlines.
