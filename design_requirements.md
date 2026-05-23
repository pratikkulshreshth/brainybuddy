# Handoff: BrainyBuddy — Kids Quiz Web App

## Overview

BrainyBuddy is a single-page, frontend-only quiz game for ~8-year-old children. It runs entirely in the browser, persists progress in `localStorage`, and is designed to feel playful, encouraging, and replayable in 3–5 minute sessions.

A full set of requirements lives in `BrainyBuddy_Requirements.md` (also included). This README is the **visual + interaction spec** that complements those requirements.

## About the Design Files

The files in this bundle are **design references created in HTML/CSS/React** — a working prototype showing the intended look, motion, and behavior. **Do not ship the prototype as-is**.

Your task is to recreate these designs in the project's target codebase using its established patterns. The requirements doc suggests **vanilla HTML + CSS + JavaScript** as the preferred stack (no build step). If you adopt that, you can lift the CSS values almost verbatim, but rewrite the JSX as plain DOM/state. React is acceptable per the requirements if implemented as a single-file setup.

## Fidelity

**High-fidelity.** Final colors, typography, spacing, motion, copy, screen flow, and component shapes are all settled. Reproduce pixel-perfectly. The three palette / button-style / corner / background variations in the prototype's Tweaks panel are **exploration only** — ship the defaults:
- Palette: **Tangerine**
- Buttons: **Stacked**
- Corners: **Medium (20px)**
- Background: **Polka dots**

---

## Design Tokens

### Colors (Tangerine palette — default)

| Token | Hex | Usage |
|---|---|---|
| `--bb-bg` | `#FFF6E8` | App background (cream) |
| `--bb-bg-alt` | `#FFEFD6` | Card backgrounds, pill backgrounds, input chrome |
| `--bb-card` | `#FFFFFF` | Phone-frame card, modals, option buttons |
| `--bb-ink` | `#2D2A4A` | Primary text (deep navy — softer than pure black) |
| `--bb-ink-soft` | `#5C5878` | Secondary text, labels, meta |
| `--bb-primary` | `#FF8A3D` | Primary buttons, brand accent, progress bar |
| `--bb-primary-ink` | `#A14400` | Bottom shadow of stacked primary buttons |
| `--bb-secondary` | `#3DBEC1` | Secondary buttons, "General Knowledge" category swatch |
| `--bb-secondary-ink` | `#0E5F62` | Bottom shadow of stacked secondary buttons |
| `--bb-success` | `#4FCB8A` | Correct-answer state, "Science" swatch, mute-on |
| `--bb-success-ink` | `#0E5C36` | Correct-answer text color |
| `--bb-error` | `#FF6B6B` | Wrong-answer state, "India" swatch |
| `--bb-error-ink` | `#8A1A1A` | (reserved) |
| `--bb-accent` | `#FFD166` | Stars, "New best" banner |
| `--bb-shadow` | `rgba(45, 42, 74, 0.18)` | All soft shadows |

> All foreground/background pairs meet WCAG AA. Never use `--bb-error` for messaging without a kind word alongside it (rule from requirements §4.2 and §5.4).

### Category swatches

| Category | Emoji | Color token | Hex |
|---|---|---|---|
| General Knowledge | 🌍 | secondary | `#3DBEC1` |
| Math | ➕ | primary | `#FF8A3D` |
| Science & Nature | 🔬 | success | `#4FCB8A` |
| India | 🇮🇳 | error | `#FF6B6B` |

### Typography

- **Family:** [Fredoka](https://fonts.google.com/specimen/Fredoka), weights 400 / 500 / 600 / 700. Fallback stack: `"Fredoka", "Baloo 2", "Nunito", system-ui, sans-serif`.
- **Default body weight:** 500. Letter-spacing on display sizes: `-0.02em` on h1/h2, `-0.01em` on buttons and category labels.
- `text-wrap: pretty` on question text and result subline.

| Role | Size | Weight | Line-height |
|---|---|---|---|
| App title `BrainyBuddy` | 40px | 700 | 1.1 |
| Result headline | 36px | 700 | 1.1 |
| Greeting `Hi, {name}!` | 28px | 700 | 1.2 |
| Question text | 22px (mobile) / 24px (≥600px) | 600 | 1.3 |
| Modal title | 22px | 700 | 1.2 |
| Primary button | 18–19px | 700 | 1 |
| Option-button text | 17px | 600 | 1.2 |
| Tagline / subgreeting | 17px | 500 | 1.3 |
| Body / meta | 14–15px | 500–600 | 1.4 |
| Pill labels (best, score, badge) | 13–14px | 600–700 | 1 |

**Minimum body size: 18px** per requirements; smaller labels (13–15px) are used only for non-essential meta text per accessibility rules.

### Spacing

A loose 4/6/8/10/14/18/22/28 px scale. No formal token set is required — match the values in `styles.css`.

### Radii

| Token | Value | Usage |
|---|---|---|
| `--bb-radius` | **20px** | Cards, buttons, option buttons, modal |
| (fixed) | 36px | Phone-frame card |
| (fixed) | 18px | Logo letter tiles, result-score chip, modal toggle knob track |
| (fixed) | 16px | Inputs, icon buttons, feedback toast |
| (fixed) | 14px | Back button, small icon buttons |
| (fixed) | 10px | Option-letter (A/B/C/D) badge |
| (fixed) | 999px | Pills, progress bar, "New best" banner, toggle |

### Shadows

- **Soft drop:** `0 28px 60px -20px var(--bb-shadow), 0 8px 18px -10px var(--bb-shadow), inset 0 0 0 1px rgba(255,255,255,0.6)` — used on the phone-frame card.
- **Stacked button "bottom":** A pseudo-element offset 4px below the button face, filled with the variant's `*-ink` color. On press, the button face translates down 4px and the bottom shrinks to 0 — gives the tactile "chunky button" feel.
- **Logo letter:** `0 6px 0 0 rgba(0,0,0,0.14)`.
- **Category card resting:** `0 4px 0 0 var(--bb-bg-alt)`; hover `0 6px 0 0 var(--cat)` with `translateY(-2px)`.

### Motion

- **Bouncy easing:** `cubic-bezier(.34,1.56,.64,1)` — use everywhere a small UI element appears or presses.
- **Button press:** 140ms transform.
- **Screen entry:** 320ms fade + 8px upward translate.
- **Confetti:** 32 pieces, fall over 0.9–1.5s, random delay 0–150ms, random rotation (squares, circles, rectangles in palette colors).
- **Shake (wrong answer):** 400ms, 4 keyframes ±8px / ±5px.
- **Star pop (result):** 400ms scale-from-0.3, rotate-from-−30° to 0, staggered 150ms.
- **"New best" wiggle:** 1.2s infinite rotation ±2°.
- **Home emoji float:** 3s infinite, ±6px vertical, ±4° rotation, staggered 300ms.
- **Auto-advance delay after answer:** **1700ms**.

> **`prefers-reduced-motion: reduce` must disable confetti, shake, the home-emoji float, and the wiggle.** Screen-fade and button feedback can stay.

---

## Screens / Views

The app has 5 screens. All transitions happen client-side, no page reloads. The whole UI lives inside a centered "phone" card (max-width 440px mobile, 560px on ≥900px viewports, min-height 720–760px, 36px corners, white background, soft shadow over a colored page background). On desktop the card is centered with the polka-dot background visible around it.

### 1. Home / Welcome

**Purpose:** Entry point. Capture the player's name, show best total, allow start.

**Layout (top to bottom, centered text):**
1. **Top row** — left: "Best: 47 ⭐" pill (hidden if zero); right: mute icon button + settings icon button. Pill backgrounds use `--bb-bg-alt`, 40×40 icon buttons, 14px radius.
2. **Logo lockup** (margin 18px / 28px):
   - Two square letter tiles "B" + "B", 56×56, 18px radius, primary + secondary backgrounds, white 32px/700 letters. First tile rotated −2°, second tile rotated +8° on top of the lockup which is rotated −2° as a whole. 6px stacked shadow underneath.
   - "Brainy" in `--bb-ink` + "Buddy" in `--bb-primary`, 40px / 700, single line.
   - Tagline: "Quiz games for curious kids! 🧠✨", 17px `--bb-ink-soft`.
3. **Name card** (`--bb-bg-alt` background, 24px radius, 22px padding):
   - Label "What's your name?" (14px / 600, soft ink).
   - Text input — white, 16px radius, 3px transparent border that becomes `--bb-primary` on focus, 18px/600 text, placeholder "Type your name…", maxLength 16.
   - **Stacked primary button**: "Start playing →", 64px tall, full width.
4. **Bottom emojis** — `🌍 ➕ 🔬 🇮🇳`, 28px, gap 14px, each floating with the staggered animation above.

**Interactions:**
- Typing in the name field updates state immediately and persists to `bb_player_name` (debounced isn't required at this size).
- Start button → navigate to Category Select; play a "tap" sound (520Hz triangle, 60ms) if unmuted.
- Mute toggle flips and persists to `bb_muted`.
- Settings icon opens the Settings modal.

### 2. Category Select

**Purpose:** Pick one of four topics.

**Layout:**
1. **Top row** — left: `← Back` pill button (same chrome as `--bb-bg-alt` pill), right: empty.
2. **Greeting**: "Hi, **{name or 'Player'}**! 👋", 28px/700, name colored `--bb-primary`.
3. **Subgreeting**: "Pick a topic 👇", 17px `--bb-ink-soft`, margin 0 0 18px.
4. **Grid** of 4 category cards — `grid-template-columns: 1fr` mobile, `1fr 1fr` at ≥600px viewports, gap 14px.

**Category card:**
- White background, 3px `--bb-bg-alt` border, 20px radius, 18px padding, flex row with 14px gap.
- **Emoji tile**: 56×56, 18px radius, background = swatch color at 13% alpha (e.g. `#3DBEC122`), centered emoji at 30px.
- **Text block**: Label 18px/700 `--bb-ink` + meta 13px/500 `--bb-ink-soft`. Meta reads "Best: 8/10 ⭐" when a high score exists for that category, else "Tap to play".
- **Trailing chevron** ›, 32px/700, in the swatch color.
- Resting shadow: `0 4px 0 0 var(--bb-bg-alt)`. Hover: border + shadow become the swatch color, `translateY(-2px)`. Active: `translateY(+2px)`, shadow shrinks.

**Interactions:** Tap card → start a 10-question round in that category.

### 3. Quiz

**Purpose:** Run a round.

**Layout (top to bottom):**
1. **Top row**: `← Quit` button (left), category badge (center, pill with swatch@13% bg and swatch text, e.g. "🌍 General Knowledge"), score pill (right, "⭐ 4").
2. **Progress block**: 10px tall track in `--bb-bg-alt`, fill in `--bb-primary` with 400ms bouncy width transition. Below: "Question **3** of 10" — 13px/600 soft ink.
3. **Question card**: `--bb-bg-alt` background, 20px radius, 22×18 padding, centered. Emoji at 44px on top, question text 22–24px/600 below.
4. **Options**: column of 4 stacked option buttons (mobile), 2×2 grid at ≥600px viewports. Each option:
   - White background, 3px `--bb-bg-alt` border, 20px radius, min-height 60px, left-aligned.
   - A 32×32 letter badge on the left (`--bb-bg-alt` bg, soft-ink "A/B/C/D"), text in middle, trailing icon slot on the right.
   - Stacked-button bottom shadow `rgba(45,42,74,0.12)`, 4px offset.
5. **Feedback toast** (only after answer): absolutely positioned bottom-center, 12×18 padding, 16px radius, pops in with bouncy keyframes, ~85% width max. Correct = `--bb-success` bg + `--bb-success-ink` text + bouncy pop. Wrong = `--bb-error` bg + white text, wraps to two lines if needed.

**Answer flow (per requirements §5.1):**
1. User taps an option (`picked` index set).
2. Immediately:
   - Selected option: if correct → `--bb-success` bg + ✅ icon + white-on-color letter badge; if wrong → `--bb-error` bg + ❌ icon. The correct option **always** flips to the success style.
   - Other (unpicked) options dim to 45% opacity.
   - Feedback toast renders. Correct picks one of: "Yes! 🎉" / "Nailed it! ⭐" / "Great job! 🌟" / "You got it! ✨" / "Awesome! 🎈". Wrong renders `"Not quite — the answer is {X}."`.
   - Sound plays: correct chime (880→1320 Hz triangle, 180ms) or wrong tone (320→200 Hz sine, 320ms).
   - On correct: confetti burst.
   - On wrong: 400ms shake on the whole screen (skip if reduced motion).
3. After **1700ms** auto-advance to next question. On the last question this transitions to the Result screen.

**Quit:** Tapping `← Quit` opens a modal. "Leave the quiz?" / "Your progress in this round will be lost." / [Keep playing] [Leave]. Leave returns to Home.

**Scoring:** +1 per correct, no negatives, no timer. (Confirmed by requirements §5.3.)

### 4. Result

**Purpose:** Celebrate, persist high score, route to next.

**Layout (centered, vertical stack, 14px gap):**
1. **3 stars** — 56px each, 10px gap, popping in with 150ms stagger. Filled stars are `--bb-accent`; empty are `rgba(0,0,0,0.12)`. Star count by score:
   - 0–3 → 0 stars
   - 4–6 → 1 star
   - 7–8 → 2 stars
   - 9–10 → 3 stars
2. **Headline** (36px/700) by score band:
   - 9–10: "Amazing! 🏆"
   - 7–8: "Great job! 🌟"
   - 4–6: "Good try! 👍"
   - 0–3: "Keep practicing! 💪"
3. **Subline** (16px/500 soft ink, max-width 320px):
   - 9–10: "You're a quiz superstar!"
   - 7–8: "You really know your stuff."
   - 4–6: "Nice work — every round you'll get even better."
   - 0–3: "Every champion starts here. Try again!"
4. **Score chip**: `"You got X out of 10 right!"`, primary@10% bg, `--bb-primary-ink` text, with the number itself 1.4× and in `--bb-primary`.
5. **"✨ New best score!"** banner — only if this score beat the prior high for this category. `--bb-accent` background, ink-on-yellow, pill shape, wiggle animation.
6. **Category meta** — small, 14px/600 soft ink: `{emoji} {label} · {name}`.
7. **Three full-width stacked buttons**:
   - Primary: "Play again 🔁" — starts a fresh round in the same category.
   - Secondary: "Pick new topic 📚" — back to Category Select.
   - Soft: "Home 🏠" — back to Home.

**Confetti** plays continuously while score ≥ 7. Win-jingle (660→880→1175→1568 Hz triangle, 220ms each, ascending) plays once on transition to Result.

### 5. Settings (modal panel)

**Triggered** from the gear icon on Home. Modal over scrim (`rgba(45, 42, 74, 0.45)`), 24px radius, 24px padding, max-width 360px, pop-in animation.

**Rows:**
- "Sounds" label + pill toggle. Toggle is a 999px pill; background = `--bb-success` when on, `rgba(0,0,0,0.15)` when off; 22px white knob slides side to side; label "On"/"Off" inside.
- Soft button: "Reset progress" — clears all `bb_*` localStorage keys after a `confirm()` dialog.
- Credit line: "Made for curious kids 💛", 13px soft ink.
- Primary button: "Close".

---

## Interactions & Behavior

### Game flow
`Home → Category Select → Quiz (10 questions) → Result → Play again | Pick new topic | Home`

### State (minimum)

| Variable | Type | Notes |
|---|---|---|
| `screen` | `'home' \| 'category' \| 'quiz' \| 'result'` | Routing |
| `name` | `string` | Mirrors `bb_player_name` localStorage |
| `muted` | `boolean` | Mirrors `bb_muted` |
| `bests` | `{ [categoryId]: number }` | Mirrors `bb_high_scores` |
| `activeCategory` | `Category \| null` | Current round's category |
| `round` | `Question[]` (length 10) | Shuffled question pool for this round; each question's options are themselves shuffled |
| `idx` | `number` (0–9) | Current question index |
| `picked` | `number \| null` | Selected option index, or null pre-answer |
| `score` | `number` | Running correct count |
| `feedback` | `{ kind, message } \| null` | Toast contents |
| `lastScore` | `number` | Final score handed to Result |
| `isNewBest` | `boolean` | Computed when entering Result |
| `confirmQuit` | `boolean` | Quit modal open |
| `showSettings` | `boolean` | Settings modal open |

### Localstorage keys (per requirements §8)

- `bb_player_name` — string
- `bb_high_scores` — `{ general_knowledge, math, science, india }` object of integers
- `bb_muted` — boolean
- `bb_rounds_played` — integer (optional, future)

Read on mount, write on change. JSON-encode object/boolean values. Wrap in try/catch — localStorage can throw in private mode.

### Audio behavior

- Use a single `AudioContext`. Lazy-init on the **first** user interaction (autoplay policy). Synthesized tones are good enough for v1; bundled mp3s under `assets/sounds/` are an acceptable upgrade per requirements §7.
- If `muted`, skip playback entirely (don't init the context).
- The four sounds:
  - `tap` — 520Hz triangle, 60ms, gain 0.08.
  - `correct` — 880Hz then 1320Hz triangle, 80ms apart, 180ms each, gain 0.2.
  - `wrong` — 320Hz to 200Hz sine sweep over 320ms, gain 0.18.
  - `win` — 660 / 880 / 1175 / 1568 Hz triangle, 100ms apart, 220ms each, gain 0.18.

### Responsive

- 360px wide must look correct (single-column options, 2×2 emoji grid disabled — keep one column).
- ≥600px viewports: category grid becomes 2×2, options grid becomes 2×2.
- ≥900px viewports: phone card grows to 560px wide, 30px padding.
- Page background polka dots (or chosen background) fills around the card.

### Accessibility

- All interactive elements ≥56px touch height (icon buttons 40×40 are tertiary actions only — settings/mute on the home screen and back buttons; spec allows this since primary game taps are option buttons + start CTA which all exceed 60px).
- High-contrast text everywhere; `--bb-ink` on `--bb-card` is ~14:1, plenty above AA.
- Don't use color alone for correct/wrong — also use ✅ / ❌ icons and explicit feedback text.
- `aria-label` on icon-only buttons.
- Honor `prefers-reduced-motion` for confetti, shake, wiggle, float.
- Use simple, age-appropriate English. Never say "Wrong" / "Fail" / "Bad". Approved messages live in the screen specs above.

---

## Content

### Question schema

```js
{
  id: "gk_001",
  category: "general_knowledge", // or "math" | "science" | "india"
  question: "Which is the largest planet in our solar system?",
  options: ["Earth", "Jupiter", "Mars", "Saturn"],
  correctIndex: 1,
  emoji: "🪐" // optional, shown on question card
}
```

### Bundled sample pool

`bb-questions.js` in this folder contains 12 questions per category (48 total) — enough to verify the round logic. **For launch you need 30+ per category (120+ total) per requirements §6.1.** A non-developer should be able to edit the file directly to add more.

### Round assembly

```
function pickRound(categoryId, n = 10) {
  pool = BB_QUESTIONS[categoryId]
  return shuffle(pool).slice(0, n).map(q => ({
    ...q,
    shuffledOptions: shuffle(
      q.options.map((text, i) => ({ text, isCorrect: i === q.correctIndex }))
    )
  }))
}
```

Both the question order **and** each question's option order must be reshuffled every round.

---

## Files in this bundle

| File | Purpose |
|---|---|
| `BrainyBuddy.html` | Prototype entrypoint — open in a browser to see the design live |
| `brainybuddy/styles.css` | All styles. Most CSS values can be copied verbatim. |
| `brainybuddy/bb-app.jsx` | Prototype app logic (React + JSX). Use as a behavior reference; reimplement in target stack. |
| `brainybuddy/bb-questions.js` | Sample question pool (12 per category). Expand for launch. |
| `brainybuddy/tweaks-panel.jsx` | Design-exploration UI used during the prototype to flip palette/button/corner/bg variations. **Not for production** — ship the defaults. |
| `BrainyBuddy_Requirements.md` | Original product requirements doc. Source of truth for scope. |

---

## Out of scope for v1

Per requirements §10: no accounts, no leaderboards, no multiplayer, no difficulty levels, no timer mode, no other languages, no backend / analytics, no native app or PWA install. The "nice-to-have" list (§11) is explicitly future work.

## Acceptance check before merge

(From requirements §12, condensed.)
- [ ] All 5 screens navigate correctly on a 360px phone and a 1280px desktop.
- [ ] 4 categories × 30+ questions each.
- [ ] Full 10-question round runs without bugs: scoring, feedback, sound, result.
- [ ] Mute toggle works and persists.
- [ ] Per-category high score persists.
- [ ] UI is 100% English — no Hindi/Hinglish anywhere in chrome or content (proper nouns like "Diwali", "Taj Mahal", "Ganga" are OK).
- [ ] App runs by opening `index.html` or `python3 -m http.server` — no build step required.
- [ ] Zero console errors in Chrome / Safari / Firefox / Edge (latest).
- [ ] `prefers-reduced-motion: reduce` disables confetti, shake, wiggle, and floating emojis.
