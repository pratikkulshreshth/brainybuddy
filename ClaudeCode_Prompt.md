# Prompt for Claude Code — BrainyBuddy implementation

Copy everything between the `---` lines into Claude Code (run it from inside the `BrainyBuddy/` project directory).

---

Build **BrainyBuddy**, a frontend-only quiz game web app for an 8-year-old child. Everything you need is already in this project directory.

## Step 1 — Read the inputs (do not skip)

Read these files completely before writing any code:

1. `BrainyBuddy_Requirements.md` — product spec. Source of truth for behavior, screens, content rules, acceptance criteria.
2. `design_requirements.md` — the design handoff from Claude Design. Defines visual tokens (colors, type, spacing, radii, shadows), components, and screen layouts. Implement the UI exactly as specified.
3. `questions/index.js` — already provides `CATEGORIES` and `getRandomQuestions(categoryId, count)`. **Use this directly. Do not re-implement sampling or rewrite the question files.**
4. Skim `questions/general_knowledge.js`, `math.js`, `science.js`, `india.js` to understand the question schema (`{ id, category, question, options, correctIndex, emoji }`). Each category has exactly 100 questions.

After reading, briefly confirm in chat what you understood about: (a) the 5 screens, (b) the design system tokens, (c) how to load 10 random questions per round. Then proceed.

## Step 2 — Tech constraints (non-negotiable)

- **Frontend only.** No backend, no DB, no build pipeline beyond what's strictly necessary.
- Preferred stack: **vanilla HTML + CSS + JavaScript (ES modules)**, no framework, no bundler. The app must run by opening `index.html` via a static server (`python3 -m http.server`) or by double-clicking, with the existing `questions/*.js` ES module imports working as-is.
- No npm dependencies at runtime. CSS reset / fonts via CDN link tags are OK.
- Persistence: `localStorage` only, with keys prefixed `bb_` (see requirements §8).
- Must be fully responsive: 360px mobile up to 1440px desktop.
- Respect `prefers-reduced-motion`.
- UI is **English only.** Zero Hindi/Hinglish words anywhere (proper nouns like "Diwali", "Taj Mahal", "Ganga" inside question content are fine — they come from the data files).

## Step 3 — Build order (suggested)

1. Set up `index.html`, `styles.css`, `app.js`. Wire up ES module import of `questions/index.js`.
2. Implement design tokens (colors, spacing, type scale, radii, shadows) from the handoff doc as CSS custom properties at `:root`.
3. Build screens in this order, one at a time, in the same SPA (no page reloads): Home → Category Select → Quiz → Result → Settings/About.
4. Implement game logic: start round → call `getRandomQuestions(categoryId, 10)` → walk through 10 questions → score → result screen.
5. Wire up answer feedback (color + emoji + 1.5s auto-advance), sound effects (correct/wrong/win, with mute toggle), and the encouraging messaging rules in §5.4.
6. Implement persistence: player name, per-category high scores, mute preference. Add a reset-progress action.
7. Polish: animations, focus states, keyboard support (Tab + Enter to answer).

## Step 4 — Sounds

Add 3 short royalty-free sound files under `assets/sounds/`: `correct.mp3`, `wrong.mp3`, `win.mp3`. If you cannot fetch them, leave a `README.md` in that folder listing what's needed and the audio code paths so the user can drop files in later. Audio must only play after first user interaction (browser autoplay policy).

## Step 5 — Verify before declaring done

Do all of these and report results:

- Open `index.html` (or run the static server) and click through one full round in each of the 4 categories. No console errors.
- Confirm a fresh round shows different questions than the previous round (random sampling working).
- Confirm answer-option positions vary across rounds (the loader shuffles options — don't undo that).
- Confirm high score persists after page reload.
- Confirm mute toggle persists after page reload.
- Confirm layout looks correct in DevTools at 360px width and at 1280px width.
- Confirm no Hindi/Hinglish words appear in any UI string.
- Confirm `prefers-reduced-motion` disables non-essential animation (test by toggling the OS setting or the DevTools emulation).
- Cross-check against the **Acceptance Criteria** in `BrainyBuddy_Requirements.md` §12 — every bullet must pass.

## Step 6 — Deliverables

When done, commit the working app and reply with:
- Tree of files you created/modified.
- Anything from the requirements or design handoff you intentionally deviated from, and why.
- Anything you couldn't complete (e.g., missing sound files) with clear instructions for the user to finish.

Do not add features beyond v1 scope (see requirements §10 Out of Scope). If something in the requirements and the design handoff conflict, ask before choosing.

---
