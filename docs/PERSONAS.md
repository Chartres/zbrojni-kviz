# PERSONAS.md — Zbrojní kvíz

Personas with concrete journeys, built by the flywheel recipe
(`flywheel/docs/standards/persona-journeys.md`). Each one is a trigger, a constraint and a finish
line in the person's life. They are the test scripts for the persona pass and the lens for
feature selection. `docs/PRD.md` §3 has the first sketch (Petr, Lucie); this file replaces it as
the test script.

How to use:
- **Testing:** journeys marked `e2e` run in the spec named next to them (`npm run e2e`; e2e also
  runs in CI). Shots land in `e2e/shots/`. Gaps are written down, not faked.
- **Feature selection:** a feature is buildable only when it names the journey below it serves and
  the step it improves. No match → a new persona with evidence (a real trigger you can name a real
  person for), or the backlog with a `persona:?` tag.

**Evidence and its limits.** The triggers come from zákon č. 90/2024 Sb. (the exam, the retake,
the two licence levels), NV č. 238/2025 Sb. § 12 (the paper's composition), the competition
review in `docs/research/competition-2026-10.md`, and the instructor offers in
`docs/outreach/2026-11-instructors/` (test C, not yet sent). Traffic is small: 14 visitors opened
the app between 7 and 21 Nov 2026 (`docs/review/2026-11-25.json`), and no learner has been
interviewed. Names are illustrative; the trigger and the constraint are what matter.

The exam (zákon 90/2024 § 20 odst. 3 písm. a); NV 238/2025 § 12): 30 questions in 40 minutes,
17 law + 5 weapons science + 5 safe handling + 3 first aid; pass at 26 for the general licence
(obecné zbrojní oprávnění), 28 for the extended one (rozšířené).

---

## P1 · Petr — first-time applicant, evenings (anchor persona)

Wants the licence for sport shooting. Studies 30 minutes in the evening and on the tram. Has
never held a gun on a range; the wording of the law questions scares him more than the content.

- **Trigger:** registered for the exam; the police gave him 12 months to pass it (§ 24 odst. 2).
- **Constraint:** short sessions, a phone, no account, nothing lost between sessions.
- **Journey (e2e — `bezpecnost.spec.ts`, `quiz.spec.ts`, `resume.spec.ts`, `daily.spec.ts`):**
  1. Home → first lesson: 12 questions, opening with safe handling (bezpečnost).
  2. Each answer → the right option at once and the cited provision.
  3. Tram stop at question 8 → later **Pokračovat** → question 9.
  4. **Lekce dokončena**, streak +1. Optional: opts in to **Otázka dne**.
- **Done:** he passes the theory part on the first attempt.
- **Watch for:** a resumed lesson restarting; the streak counting an unfinished lesson.
  Otázka dne failed its own test (1 opt-in of 30 needed, 14 visitors: underpowered); whether it
  stays is Pavol's call, not this journey's.

## P2 · Lucie — failed the theory once, one retake left

The law allows one retake of the exam (§ 24 odst. 2 písm. a)); after that only the komisionální
zkouška remains (§ 24 odst. 3). She failed on the law questions, where options differ by a
word or two, and needs to drill her own mistakes, not start over.

- **Trigger:** "Neprospěl(a)" at the exam; the retake date.
- **Constraint:** motivation is fragile; the drill must target what she got wrong.
- **Journey (e2e — `personas.spec.ts` P2, `reading-aid.spec.ts`):**
  1. **Procvičovat** → **Zkušební test** → 24 of 30 → **Neprospěl(a)**, "Zbrojní oprávnění: 26 z
     30 ✗", **Chybné odpovědi (6)**.
  2. **Opakovat chyby** → her six misses come first.
  3. In law practice she turns on **Zvýraznit rozdíly** to see where long options differ.
- **Done:** she passes the retake.
- **Gap:** **Opakovat chyby** is the whole review queue, not her six misses: it holds every
  question seen and not yet mastered (two right in a row), so after this mock it runs to 30
  (`needsReviewIds`, `src/domain/progress.ts`). The misses come first, so the journey works if she
  stops after six, but the label and the count promise less than they deliver. Product wording
  is Pavol's call; this is the evidence for it.

## P3 · Tomáš — concealed carry, so 28 not 26

Wants to carry a pistol concealed for self-defence. That needs the extended licence (§ 12
odst. 2 písm. c)), age 21, and 28 of 30 in the theory part. He also wants to know where nutná
obrana ends.

- **Trigger:** applying for rozšířené zbrojní oprávnění.
- **Constraint:** a mock that says "Prospěl(a)" at 27 is a fail for him.
- **Journey (e2e — `personas.spec.ts` P3, `cases.spec.ts`, `statute.spec.ts`):**
  1. Mock exam, 27 right → **Prospěl(a)**, "Zbrojní oprávnění: 26 z 30 ✓ · rozšířené: 28 z 30 ✗".
  2. Cases → nutná obrana: situation, then rule, then the provision, to the end.
  3. After answering a law question he reads the cited provision set like a printed statute.
- **Done:** 28 or more on the day.
- **Watch for:** the result line hiding the extended bar; the **Zkušební test** card names only
  26 ("uspějete s 26 správnými"), so the 28 shows up only on the result.

## P4 · Jana and her learners — a shooting instructor's course

Runs a course and wants her learners to drill the theory between sessions and to see who is
ready. The offers to instructors and clubs (test C) are drafted, not sent.

- **Trigger:** a new course group.
- **Constraint:** no backend and no accounts; a class lives in a link and a backup file.
- **Journey (e2e — `classroom.spec.ts`):**
  1. `/instruktor/` → creates a class → shares the link.
  2. A learner joins by the link, practises, sends a summary.
  3. The summary lands on Jana's instructor page; she downloads the class backup.
- **Done:** she knows before the exam which learners are not ready.
- **Watch for:** a class lost when the browser storage is cleared without a backup. Evidence is
  thin until test C runs: no `class_*` events recorded so far.

## P5 · Karel — studied from an old app, checks by search

Learned from the most-reviewed Android app, which still has the 2021 question set (last updated
20 Jan 2021; competition review). Unsure whether a question is still in the 2026 set, he
searches it or the okruh.

- **Trigger:** doubt about the question set, not about one answer.
- **Constraint:** he lands on a static page from a search; it must show the 2026 wording and
  answer before he trusts the app.
- **Journey (e2e — `personas.spec.ts` P5; no-JS pages in `seo.spec.ts`):**
  1. Search → `/okruh/zakon-o-zbranich/` (or an `/otazka/…` page, or `/zkouska/`).
  2. The app boots into that okruh's practice; he answers; the right option is marked.
- **Done:** he studies the 2026 set, not the 2021 one.
- **Watch for:** a static page without its answer in the HTML; a deep link that drops him on Home.

---

## Journey ↔ automation map

| Persona | Journey | Where it runs |
|---------|---------|---------------|
| P1 Petr | first lesson, daily lesson, resume, Otázka dne | `e2e/bezpecnost.spec.ts`, `e2e/quiz.spec.ts`, `e2e/resume.spec.ts`, `e2e/daily.spec.ts` |
| P2 Lucie | failed mock → Opakovat chyby; reading aid | `e2e/personas.spec.ts` (shots `persona-lucie-*`), `e2e/reading-aid.spec.ts` |
| P3 Tomáš | 27/30 against the 28 bar; nutná obrana; statute | `e2e/personas.spec.ts` (shot `persona-tomas-*`), `e2e/cases.spec.ts`, `e2e/statute.spec.ts` |
| P4 Jana | class link → learner summary → instructor page | `e2e/classroom.spec.ts` |
| P5 Karel | search → okruh deep link → practice | `e2e/personas.spec.ts` (shot `persona-karel-*`), `e2e/seo.spec.ts` |

**Seasonal pass.** When MV ČR publishes a new question file (the current one is dated 15 Dec
2025, valid from 1 Jan 2026), walk P1, P2 and P5 on the new data before anything else.

## Sources

- Zákon č. 90/2024 Sb. § 12 odst. 2, § 20 odst. 3, § 24 odst. 2–3: text in `data/law/2024-90.json`
  (from the official collection; URL in that file).
- NV č. 238/2025 Sb. § 12: `data/law/2025-238.json`.
- Competition and the 2021-set app: `docs/research/competition-2026-10.md` (2026-10-27).
- Traffic and tests C/D: `docs/review/2026-11-25.json`.
