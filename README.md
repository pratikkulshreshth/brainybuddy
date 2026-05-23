# BrainyBuddy

A fun, frontend-only quiz game for ~8-year-old kids. Four categories
(General Knowledge, Math, Science & Nature, India), 100 questions
each, 10-question rounds with shuffled options and a celebratory
result screen.

Built with vanilla HTML + CSS + ES-module JavaScript. No build step,
no dependencies, no backend. Persists name, high scores, and mute
preference in `localStorage`. Works offline as an installable PWA.

## Run locally

```bash
python3 -m http.server 8765
# then open http://localhost:8765/
```

Or just double-click `index.html` (some browsers block ES module
imports from `file://` — if you see a blank page, use the server).

## Test on your phone over WiFi

```bash
python3 -m http.server 8765 --bind 0.0.0.0
ipconfig getifaddr en0     # macOS: grab your Mac's LAN IP
```

Open `http://<that-ip>:8765/` on the phone.

## Install as a PWA

- **iOS Safari:** Share → "Add to Home Screen".
- **Android Chrome:** the install prompt appears automatically over HTTPS (e.g. once deployed).

## Project structure

```
.
├── index.html
├── styles.css
├── app.js
├── manifest.webmanifest
├── sw.js                       # service worker (offline cache)
├── favicon.svg
├── assets/
│   ├── icons/                  # PNG icons for PWA install
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   └── icon-maskable-512.png
│   └── sounds/
│       └── README.md           # v1 uses Web Audio synth; drop mp3s here to upgrade
└── questions/
    ├── index.js                # CATEGORIES + getRandomQuestions()
    ├── general_knowledge.js    # 100 questions
    ├── math.js                 # 100 questions
    ├── science.js              # 100 questions
    └── india.js                # 100 questions
```

## Editing questions

Each category file is a plain JS array of objects. Schema:

```js
{ id: "gk_001", category: "general_knowledge", question: "...", options: [...], correctIndex: 1, emoji: "🪐" }
```

Add, remove, or reword freely — no build step required. `getRandomQuestions(categoryId, 10)`
in `questions/index.js` samples 10 unique questions per round and
re-shuffles each question's option order.
