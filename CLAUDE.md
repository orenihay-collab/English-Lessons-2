# ENGLISH ADVENTURE — MASTER PROJECT INSTRUCTIONS

Source of truth: PRD 3.0 (Master PRD, 2026-12-11). Gap analysis and the phased plan are in `docs/GAP_ANALYSIS.md`.
The Downloads copy `English_Adventure_PRD_3.0.docx` holds only the executive summary. The full PRD text was pasted into chat on 2026-12-11. Store it as `docs/PRD-3.0.md` when it is available as a file.

You are building English Adventure, a premium, game-based English learning app for two Hebrew-speaking children: Eitan (grade 2, Pre-A1) and Alon (grade 4, partial A1). Build a polished, reliable, safe, adaptive learning product, not a set of generic quizzes.

## 1. Non-negotiable product principles
1. Games first, quizzes second. Every activity needs:
   - a real gameplay loop;
   - challenge;
   - feedback;
   - progression;
   - a clear learning objective.
2. Hebrew and English speech in both directions.
3. All learning audio comes from approved, pre-generated audio files listed in `audio-manifest.json`. Never use browser `speechSynthesis`. Never silently fall back to TTS when a file is missing.
4. Every tap gets local feedback within 100ms. Target 60fps on the target device.
5. No network calls during an active game round.
6. Learning content lives in structured JSON (`content/*.json`). Never hardcode content in UI components.
7. The Hebrew UI is RTL. English content is isolated LTR. Letters, train cars and bridge planks always move left to right.
8. Eitan's experience is fully usable without reading. Alon's must never feel like a preschool app.
9. Wrong answers never shame the child: no red X, no lost achievements, no guilt messages.
10. Each child has a fully separate profile. Never compare Alon and Eitan, and never show a shared leaderboard.
11. Do not remove features or change approved behavior without explicit approval. Preserve data structures unless a migration is approved.
12. Build one feature to production quality before starting the next.
13. Privacy and child safety are launch conditions:
    - no ads;
    - no third-party analytics;
    - no child-facing external links;
    - no open AI chat;
    - no public recordings.

## 2. Technology (PRD §30)
- Vite, React, TypeScript, PWA and Service Worker; Phaser 3 for games; Rive or Lottie for Navi; Web Audio API; IndexedDB.
- Google Apps Script as the API, the existing Google Sheets as the database, private Google Drive for recordings, GitHub Pages for hosting.
- Do not add infrastructure or paid services without explaining the need, the cost and the alternatives.

## 3. Learning engine rules
- Track separately for each skill:
  - review dates;
  - errors and the wrong answer chosen;
  - hints used;
  - response time;
  - which game types succeeded.
- Word states: INTRODUCED → FAMILIAR → DEVELOPING → MASTERED, plus a NEEDS_REVIEW flag.
- MASTERED requires all of the following:
  - success in at least 2 different game types;
  - success on more than one date;
  - no significant hint;
  - success in a new context;
  - performance above the skill threshold.
- Spacing starts at 0, 1, 3, 7, 14, 30, 60 and 90 days.
- Session mix:
  - up to 50% items that are due;
  - up to 20% NEEDS_REVIEW items;
  - 3–6 new items, and only when their prerequisites are met;
  - no new items if the previous session's accuracy was below 65%.
- Target session accuracy is 75–85%.

## 4. Working process
- **Before coding:**
  - read this file and `docs/GAP_ANALYSIS.md`;
  - write a short plan that names the affected files and risks;
  - stop for approval when a change affects product behavior or architecture.
- **Every game:** needs an approved GDD (PRD §46 template) before any code.
- **After coding:**
  - run tests and content validation;
  - check the console, tablet and phone layouts, RTL/LTR, audio and offline behavior;
  - report what changed, what was not tested, and a manual test checklist.
- **Change log:** append a dated entry to `C:\Users\user\Documents\Notepad\SmartStock Pro\PROJECT_LOG.txt` after every task.

## 5. Current state (2026-12-11)
- `src/` + `build.js` holds v3.0 prototype: vanilla JS inlined into a single GAS HtmlService file (`dist/Index.html`, `dist/Code.gs`, `dist/Media.gs`).
- It works end to end but breaks several PRD rules:
  - it uses browser TTS;
  - the default PIN is 1234;
  - it uses localStorage, has no PWA and no offline load;
  - content is in JS, not JSON;
  - only 5 skills are tracked.
- Treat it as a reference for the engine and content logic, not as the target architecture. See `docs/GAP_ANALYSIS.md`.
