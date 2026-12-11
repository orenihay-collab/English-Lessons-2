# English Adventure — Personalized Bilingual English Platform

**GitHub Authoritative Repository:** `https://github.com/orenihay-collab/English-Lessons-2`  
**Primary Learners:** Alon (Grade 4) & Eitan (Grade 2)  
**Backend / Database:** Google Apps Script (`public/gas/Code.gs`) + Google Sheets (15 tables)  
**Standalone GAS Frontend:** `public/gas/Index.html`  
**Media Asset Architecture:** `public/MEDIA/manifest.json` + `src/assets/images/` + `src/components/VocabIllustration.tsx`

## Core Architecture

1. **Design Tokens (`src/design-tokens.ts`)** — Centralized colors, Rubik + Plus Jakarta Sans + JetBrains Mono typography, spacing, motion curves, 16 Sound IDs, and media paths.
2. **Adaptive Spaced-Repetition & Memory Engine (`src/engines/memoryEngine.ts`)** — 7-state word mastery (`NEW` → `MASTERED` / `NEEDS_REVIEW`), 8-dimensional skill tracking, `[0, 1, 3, 7, 14, 30, 60, 90]` day review intervals, adaptive lesson generator (30% review / 40% new / 20% context / 10% challenge), and data-driven recommendations.
3. **Sound Mixing & Bilingual Voice Engines (`src/engines/soundEngine.ts`, `src/engines/voiceEngine.ts`)** — Web Audio API sound identity with 5-channel volume mixing, voice ducking, world ambient soundscapes, consistent EN/HE speech synthesis (normal + slow `0.68x`), and child-friendly speech recognition with typing fallback.
4. **Google Sheets Deployment Kit (`public/gas/`)**:
   - `public/gas/Code.gs` — Paste into Google Sheets → Extensions → Apps Script, run `setupDatabaseAndMedia()` once to provision all 15 sheets + Google Drive `ENGLISH_ADVENTURE_MEDIA` folders.
   - `public/gas/Index.html` — Add as `Index.html` in Apps Script and deploy as Web App.
   - `public/MEDIA/manifest.json` — Complete asset manifest and Drive folder mapping.

## Backup to GitHub (`orenihay-collab/English-Lessons-2`)

```bash
git init
git remote add origin https://github.com/orenihay-collab/English-Lessons-2.git
git add .
git commit -m "feat: English Adventure v1.0 with GAS Code.gs, Index.html, MEDIA kit, and adaptive learning platform"
git branch -M main
git push -u origin main
```
