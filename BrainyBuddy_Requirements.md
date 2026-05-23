# BrainyBuddy — Requirements Document

A fun, frontend-only quiz game web app for kids around 8 years old. This document is the single source of truth for both implementation (Claude Code) and visual design (Claude Design).

---

## 1. Project Overview

**Name:** BrainyBuddy
**Type:** Single-page web application (frontend-only)
**Primary audience:** 8-year-old children, India-based (but UI is English-only)
**Goal:** A delightful, replayable quiz game that helps a child learn while having fun.
**Tone:** Encouraging, playful, never punishing.

---

## 2. Technical Constraints

- **Frontend only.** No backend, no database, no server, no auth, no analytics service.
- **No build complexity required.** Should run by opening `index.html` in a browser, or via a simple static server.
- **Suggested stack:** Plain HTML + CSS + vanilla JavaScript in a single project. (React is acceptable if implemented as a single-file setup with no heavy tooling, but vanilla JS is preferred for simplicity.)
- **No external runtime dependencies** except optionally a CSS reset / Google Font / open-licensed sound files.
- **Persistence:** Use `localStorage` only — to remember player name, high score, and mute preference. No cookies, no external storage.
- **Browser support:** Latest Chrome, Safari, Firefox, Edge. No IE.
- **Responsive:** Must work on mobile (portrait, ~360px wide) and desktop (up to ~1440px). Tablet sizes in between should also look good.
- **Offline-friendly:** Once loaded, the app should work without internet (all assets bundled locally).

---

## 3. Target User Profile

- Age ~8, reading ability at roughly grade-3 English level.
- May be using a parent's phone, a family tablet, or a laptop.
- Short attention span — sessions should be playable in 3–5 minutes.
- Motivated by visual rewards, encouragement, and progress.

---

## 4. Visual & Design Requirements

### 4.1 Style
- **Emoji + playful flat design.** No mascot character required.
- Bold, rounded shapes; thick borders or soft shadows OK.
- Liberal use of relevant emojis as visual anchors (e.g., 🌍 for General Knowledge, ➕ for Math).
- Bright, kid-friendly color palette. Suggested: a warm primary (orange/yellow), a friendly secondary (teal/sky blue), a success green, an error coral, on an off-white/cream background. Final palette to be decided by Claude Design.
- Large, rounded sans-serif font. Suggested family: Nunito, Baloo 2, or Fredoka. Minimum 18px body text; larger for questions and buttons.

### 4.2 Accessibility for kids
- Buttons minimum 56px tall, easy to tap.
- High contrast text (WCAG AA minimum).
- No tiny icons or hover-only interactions.
- Avoid time pressure that feels stressful (see Section 5.4).
- Avoid red-as-failure dominance — use encouraging language alongside any error color.

### 4.3 Motion
- Light, fun micro-animations: button press bounce, correct-answer confetti or sparkle, wrong-answer gentle shake.
- Respect `prefers-reduced-motion` — disable non-essential animations when set.

### 4.4 Language
- **English only on UI.** No Hindi, Hinglish, or other Indian-language words anywhere in the interface, buttons, messages, or content.
- Use simple, age-appropriate English. Example messages: "Great job!", "Nice try!", "You got it!", "Almost!", "Let's keep going!"

---

## 5. Functional Requirements

### 5.1 Screens / Views
The app has 5 screens. All transitions happen client-side without page reloads.

1. **Home / Welcome screen**
   - App title "BrainyBuddy" with a fun logo treatment.
   - Tagline (e.g., "Quiz games for curious kids!").
   - Input field for child's name (optional — defaults to "Player").
   - "Start" button → goes to Category Select.
   - Small mute toggle (🔊 / 🔇) in a corner.
   - If a high score exists in `localStorage`, show "Best Score: X ⭐".

2. **Category Select screen**
   - Greeting: "Hi, [Name]! Pick a topic 👇"
   - 4 large category cards in a grid (2x2 on mobile, 1x4 or 2x2 on desktop):
     - 🌍 General Knowledge
     - ➕ Math
     - 🔬 Science & Nature
     - 🇮🇳 India (English)
   - Tapping a card → goes to Quiz screen for that category.
   - Back arrow to Home.

3. **Quiz screen**
   - Progress indicator at top: "Question 3 of 10" + progress bar.
   - Category badge (small) at top.
   - Question text (large, centered).
   - Optional emoji or small illustration that matches the question (no images required if hard to source).
   - 4 answer buttons (A/B/C/D), full-width on mobile, stacked or 2x2 on desktop.
   - On answer tap:
     - Selected button highlights.
     - Correct answer turns green with ✅; if user was wrong, their pick turns coral with ❌ and the correct one also turns green.
     - Brief feedback message: "Yes! 🎉" or "Not quite — the answer is [X]."
     - Sound effect plays (if not muted).
     - 1.5s delay, then auto-advance to next question (or a "Next" button — implementer's choice, but auto-advance preferred for flow).
   - Running score visible (e.g., "⭐ 4").
   - Quit button (top-left) → confirms then returns to Home.

4. **Result screen**
   - Big celebratory headline based on score:
     - 9–10/10: "Amazing! 🏆"
     - 7–8/10: "Great job! 🌟"
     - 4–6/10: "Good try! 👍"
     - 0–3/10: "Keep practicing! 💪"
   - Score display: "You got X out of 10 right!"
   - Stars earned (1–3 stars based on score band).
   - "New best score!" banner if applicable.
   - Buttons: "Play Again" (same category), "Pick New Topic" (back to Category Select), "Home".

5. **(Optional) Settings / About panel**
   - Mute toggle.
   - Reset progress button (clears localStorage with confirm).
   - Credit line.

### 5.2 Game Flow
Home → Category Select → Quiz (10 questions) → Result → loop.

### 5.3 Quiz Mechanics
- **10 questions per round**, randomly sampled (without repeat) from the chosen category's question pool.
- **Multiple choice, 4 options.** Exactly 1 correct answer per question.
- **Option order is shuffled** each time so the correct answer isn't always in the same position.
- **1 point per correct answer.** No negative marking.
- **No timer.** Kids play at their own pace. (If a timer is ever added later, it should be optional and gentle.)
- **No lives / no game over.** Wrong answers don't end the game.

### 5.4 Encouragement Rules
- Every wrong answer is followed by a kind message + the correct answer shown.
- Never use words like "Fail", "Wrong!", "Bad". Prefer "Not quite", "Almost", "Try again next time".
- Result screen always ends positively, even at 0/10.

---

## 6. Content Requirements

### 6.1 Question Pool Size
- Each category ships with **exactly 100 questions** at launch.
- Total: **400 questions**.
- Each round randomly samples **10 questions without repetition** from the chosen category's 100-question pool. Use a Fisher–Yates shuffle (or equivalent) on a copy of the pool and take the first 10. This guarantees fresh, varied gameplay across replays.

### 6.2 Question Schema
Each question is an object:
```js
{
  id: "gk_001",
  category: "general_knowledge", // or "math", "science", "india"
  question: "Which is the largest planet in our solar system?",
  options: ["Earth", "Jupiter", "Mars", "Saturn"],
  correctIndex: 1,
  emoji: "🪐" // optional, displayed near question
}
```

### 6.3 Category Content Guidelines

**General Knowledge** (🌍)
- Countries, capitals, flags, world landmarks, oceans, continents.
- Simple world facts a curious 8-year-old would find interesting.

**Math** (➕)
- Grade-3 level: addition, subtraction, multiplication tables up to 10, simple division, basic fractions (half, quarter), patterns, money word problems in generic currency or just numbers.
- Avoid currency symbols specific to any country in questions, OR use ₹ consistently — implementer's call, but be consistent.

**Science & Nature** (🔬)
- Animals (habitats, baby names, diets), plants, weather, space basics, human body basics, simple physics (float/sink, magnets).

**India (English)** (🇮🇳)
- Indian states & capitals, famous monuments (Taj Mahal, Red Fort, etc.), national symbols (tiger, peacock, lotus), major festivals described in English (e.g., "Festival of lights" for Diwali), rivers, mountains, famous historical figures suitable for kids.
- **All content written in English.** No Hindi/Sanskrit/regional words even for festival or place names beyond the proper noun itself (proper nouns like "Diwali", "Taj Mahal", "Ganga" are OK).

### 6.4 Content Storage
- Questions live in a single JS file (e.g., `questions.js`) as an array, or split per-category into `questions/general_knowledge.js`, etc.
- Easy for a non-developer to edit/add questions later.

---

## 7. Audio Requirements

- **Sound effects only.** No background music.
- 3 sounds needed:
  - Correct answer: short positive chime.
  - Wrong answer: gentle "uh-oh" tone (not harsh).
  - Round complete: short victory jingle.
- All sounds short (<2 seconds).
- Sourced from royalty-free libraries (e.g., Pixabay, freesound.org) and bundled in `/assets/sounds/`.
- **Mute toggle** persists in `localStorage`. Default: unmuted, but respect browser autoplay policy (sounds play only after first user interaction).

---

## 8. Data Persistence (localStorage)

Store these keys:
- `bb_player_name` — string
- `bb_high_scores` — object: `{ general_knowledge: 8, math: 10, science: 7, india: 9 }`
- `bb_muted` — boolean
- `bb_rounds_played` — integer (optional, for future achievements)

Provide a "Reset progress" action that clears all `bb_*` keys.

---

## 9. File / Project Structure (suggested)

```
BrainyBuddy/
├── index.html
├── styles.css
├── app.js              // main game logic, screen routing
├── questions/
│   ├── index.js               // exports CATEGORIES + getRandomQuestions(category, count)
│   ├── general_knowledge.js   // 100 questions
│   ├── math.js                // 100 questions
│   ├── science.js             // 100 questions
│   └── india.js               // 100 questions
├── assets/
│   ├── sounds/
│   │   ├── correct.mp3
│   │   ├── wrong.mp3
│   │   └── win.mp3
│   └── icons/          // any custom SVGs (optional)
└── README.md
```

Single-file HTML/JS/CSS is also acceptable if the implementer prefers — but separating concerns is recommended for easier content editing.

---

## 10. Out of Scope (for v1)

- User accounts / login.
- Leaderboards across users.
- Multiplayer / 2-player mode.
- Question difficulty levels (all questions are mixed/age-appropriate).
- Timed mode.
- Multiple languages.
- Backend, analytics, telemetry.
- Native app / PWA install (could be a future enhancement — see Section 11).

---

## 11. Nice-to-Have (Future)

- PWA manifest so the app can be added to a phone home screen and played offline.
- Daily streak counter.
- Achievement badges ("Math Whiz", "World Explorer").
- Parent dashboard (would require persistence beyond v1 scope).
- More categories: Sports, History, English Vocabulary.

---

## 12. Acceptance Criteria

The v1 is complete when:
- All 5 screens render and navigate correctly on mobile and desktop.
- 4 categories each have 30+ questions in the requested format.
- A full 10-question round can be played without bugs, including correct scoring, feedback, sound, and result screen.
- Mute toggle works and persists.
- High scores persist per category.
- UI is 100% English with no Hindi/Hinglish words.
- App runs by simply opening `index.html` (or via `python3 -m http.server`) with no build step.
- No console errors in supported browsers.
- Looks visually polished on a 360px-wide phone and a 1280px-wide desktop.
