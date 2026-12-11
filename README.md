# English Adventure 3.0

A personal bilingual (Hebrew/English) English-learning app for Alon and Eitan, built against PRD 3.0.
This branch (`v3`) is a separate code base from `main`, which holds the original React/Vite app.

## Install in Google Sheets
`dist/Code.gs`, `dist/Media.gs` and `dist/Index.html` are the install files. Step-by-step instructions are in `dist/INSTALL.md`.

## Build
```
node build.js        # src/ + gas/ -> dist/
```

## Docs
- `CLAUDE.md`: project instructions
- `docs/GAP_ANALYSIS.md`: gaps against PRD 3.0 and the phased plan
- `docs/AUDIO_AUDIT.md`: why the speech sounds wrong and the fix plan

## Voice lab
`tools/voice-bench`: compares candidate Hebrew and English voices so the parent can approve them.
```
cd tools/voice-bench && npm install && node serve.js   # http://localhost:8792
```
