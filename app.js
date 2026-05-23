// BrainyBuddy — main app logic.
// Vanilla ES modules. No framework. Renders into #app.

import { CATEGORIES, getRandomQuestions } from "./questions/index.js";

// ──────────────────────────────────────────────────────────────
// Constants
// ──────────────────────────────────────────────────────────────

const STORAGE = {
  name: "bb_player_name",
  highScores: "bb_high_scores",
  muted: "bb_muted",
  roundsPlayed: "bb_rounds_played",
};

const CATEGORY_TOKENS = {
  general_knowledge: { color: "var(--bb-secondary)", bg: "rgba(61, 190, 193, 0.13)" },
  math:              { color: "var(--bb-primary)",   bg: "rgba(255, 138, 61, 0.13)" },
  science:           { color: "var(--bb-success)",   bg: "rgba(79, 203, 138, 0.16)" },
  india:             { color: "var(--bb-error)",     bg: "rgba(255, 107, 107, 0.13)" },
};

const CATEGORY_META = {
  general_knowledge: { tap: "Get worldly!" },
  math: { tap: "Number time!" },
  science: { tap: "Curious minds!" },
  india: { tap: "Explore India!" },
};

const CORRECT_CHEERS = ["Yes! 🎉", "Nailed it! ⭐", "Great job! 🌟", "You got it! ✨", "Awesome! 🎈"];

const AUTO_ADVANCE_MS = 1700;

const RESULT_BANDS = [
  { min: 9, stars: 3, headline: "Amazing! 🏆",       subline: "You're a quiz superstar!" },
  { min: 7, stars: 2, headline: "Great job! 🌟",     subline: "You really know your stuff." },
  { min: 4, stars: 1, headline: "Good try! 👍",      subline: "Nice work — every round you'll get even better." },
  { min: 0, stars: 0, headline: "Keep practicing! 💪", subline: "Every champion starts here. Try again!" },
];

const prefersReducedMotion =
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ──────────────────────────────────────────────────────────────
// localStorage helpers (private mode safe)
// ──────────────────────────────────────────────────────────────

function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore — private mode etc. */
  }
}

function lsResetAll() {
  try {
    Object.values(STORAGE).forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}

// ──────────────────────────────────────────────────────────────
// Audio engine — synthesized via Web Audio API.
// Lazily initialized on first interaction (browser autoplay policy).
// ──────────────────────────────────────────────────────────────

let audioCtx = null;

function ensureAudio() {
  if (state.muted) return null;
  if (audioCtx == null) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playTone({ freq, type = "triangle", durationMs = 180, gain = 0.18, slideTo = null, startAt = 0 }) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + startAt;
  const stop = start + durationMs / 1000;

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo != null) osc.frequency.exponentialRampToValueAtTime(slideTo, stop);

  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, stop);

  osc.connect(g).connect(ctx.destination);
  osc.start(start);
  osc.stop(stop + 0.02);
}

const SOUNDS = {
  tap()    { playTone({ freq: 520, type: "triangle", durationMs: 60,  gain: 0.08 }); },
  correct(){
    playTone({ freq: 880,  type: "triangle", durationMs: 180, gain: 0.2 });
    playTone({ freq: 1320, type: "triangle", durationMs: 180, gain: 0.2, startAt: 0.08 });
  },
  wrong()  { playTone({ freq: 320, type: "sine", durationMs: 320, gain: 0.18, slideTo: 200 }); },
  win() {
    const notes = [660, 880, 1175, 1568];
    notes.forEach((n, i) => playTone({ freq: n, type: "triangle", durationMs: 220, gain: 0.18, startAt: i * 0.1 }));
  },
};

// ──────────────────────────────────────────────────────────────
// State
// ──────────────────────────────────────────────────────────────

const state = {
  screen: "home", // 'home' | 'category' | 'quiz' | 'result'
  name: lsGet(STORAGE.name, ""),
  muted: lsGet(STORAGE.muted, false),
  bests: lsGet(STORAGE.highScores, {}),
  activeCategory: null, // category object
  round: [],
  idx: 0,
  picked: null,
  score: 0,
  feedback: null, // { kind: 'correct'|'wrong', message }
  lastScore: 0,
  isNewBest: false,
  confirmQuit: false,
  showSettings: false,
  isAdvancing: false,
};

function bestTotal() {
  return Object.values(state.bests).reduce((a, b) => a + (Number(b) || 0), 0);
}

function bestFor(cid) {
  return Number(state.bests[cid] || 0);
}

// ──────────────────────────────────────────────────────────────
// Render
// ──────────────────────────────────────────────────────────────

const app = document.getElementById("app");
const modalRoot = document.getElementById("modal-root");
const confettiLayer = document.getElementById("confetti-layer");

function render() {
  app.innerHTML = "";
  const card = el("div", { class: "card" });

  if (state.screen === "home") renderHome(card);
  else if (state.screen === "category") renderCategory(card);
  else if (state.screen === "quiz") renderQuiz(card);
  else if (state.screen === "result") renderResult(card);

  app.appendChild(card);

  renderModals();
}

function renderModals() {
  modalRoot.innerHTML = "";
  if (state.confirmQuit) renderQuitModal();
  if (state.showSettings) renderSettingsModal();
}

// ──────────────────────────────────────────────────────────────
// DOM helpers
// ──────────────────────────────────────────────────────────────

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "style") node.setAttribute("style", v);
    else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === "html") {
      node.innerHTML = v;
    } else {
      node.setAttribute(k, v);
    }
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  return node;
}

function stackedBtn(label, onClick, { variant = "primary", tall = false, ariaLabel } = {}) {
  const classes = ["btn-stacked"];
  if (variant === "secondary") classes.push("secondary");
  if (variant === "soft") classes.push("soft");
  if (variant === "danger") classes.push("danger");
  if (tall) classes.push("is-tall");
  return el(
    "button",
    {
      type: "button",
      class: classes.join(" "),
      "aria-label": ariaLabel,
      onClick: (e) => {
        SOUNDS.tap();
        onClick(e);
      },
    },
    label,
  );
}

// ──────────────────────────────────────────────────────────────
// HOME
// ──────────────────────────────────────────────────────────────

function renderHome(card) {
  const home = el("div", { class: "home" });

  const top = el("div", { class: "top-row" });
  const total = bestTotal();
  if (total > 0) {
    top.appendChild(el("div", { class: "pill" }, `Best: ${total} ⭐`));
  } else {
    top.appendChild(el("span", {}));
  }
  top.appendChild(
    el(
      "div",
      { class: "icon-group" },
      muteButton(),
      el(
        "button",
        {
          type: "button",
          class: "icon-btn",
          "aria-label": "Open settings",
          onClick: () => {
            state.showSettings = true;
            renderModals();
          },
        },
        "⚙️",
      ),
    ),
  );
  home.appendChild(top);

  // Logo lockup
  const lockup = el(
    "div",
    { class: "logo-lockup" },
    el(
      "div",
      { class: "logo-tiles" },
      el("div", { class: "logo-tile one" }, "B"),
      el("div", { class: "logo-tile two" }, "B"),
    ),
    el(
      "div",
      { class: "logo-title" },
      "Brainy",
      el("span", { class: "accent" }, "Buddy"),
    ),
    el("div", { class: "tagline" }, "Quiz games for curious kids! 🧠✨"),
  );
  home.appendChild(lockup);

  // Name card
  const nameCard = el("div", { class: "name-card" });
  nameCard.appendChild(el("label", { class: "name-label", for: "bb-name" }, "What's your name?"));
  const input = el("input", {
    id: "bb-name",
    class: "name-input",
    type: "text",
    placeholder: "Type your name…",
    maxlength: "16",
    value: state.name || "",
    autocomplete: "off",
    onInput: (e) => {
      state.name = e.target.value;
      lsSet(STORAGE.name, state.name);
    },
  });
  nameCard.appendChild(input);
  nameCard.appendChild(
    stackedBtn("Start playing →", () => {
      state.screen = "category";
      render();
    }, { tall: true }),
  );
  home.appendChild(nameCard);

  // Bottom floating emojis
  home.appendChild(
    el(
      "div",
      { class: "home-emojis", "aria-hidden": "true" },
      el("span", {}, "🌍"),
      el("span", {}, "➕"),
      el("span", {}, "🔬"),
      el("span", {}, "🇮🇳"),
    ),
  );

  card.appendChild(home);
}

function muteButton() {
  return el(
    "button",
    {
      type: "button",
      class: "icon-btn",
      "aria-label": state.muted ? "Unmute sounds" : "Mute sounds",
      "aria-pressed": String(state.muted),
      onClick: () => {
        state.muted = !state.muted;
        lsSet(STORAGE.muted, state.muted);
        render();
      },
    },
    state.muted ? "🔇" : "🔊",
  );
}

// ──────────────────────────────────────────────────────────────
// CATEGORY SELECT
// ──────────────────────────────────────────────────────────────

function renderCategory(card) {
  const top = el(
    "div",
    { class: "top-row" },
    el(
      "button",
      {
        type: "button",
        class: "back-btn",
        "aria-label": "Back to home",
        onClick: () => {
          SOUNDS.tap();
          state.screen = "home";
          render();
        },
      },
      "← Back",
    ),
    el("span", {}),
  );
  card.appendChild(top);

  const name = (state.name || "").trim() || "Player";
  card.appendChild(
    el(
      "h2",
      { class: "greeting" },
      "Hi, ",
      el("span", { class: "name" }, name),
      "! 👋",
    ),
  );
  card.appendChild(el("p", { class: "subgreeting" }, "Pick a topic 👇"));

  const grid = el("div", { class: "category-grid" });
  for (const cid of ["general_knowledge", "math", "science", "india"]) {
    const cat = CATEGORIES[cid];
    const tokens = CATEGORY_TOKENS[cid];
    const best = bestFor(cid);
    const meta = best > 0 ? `Best: ${best}/10 ⭐` : `Tap to play`;
    grid.appendChild(
      el(
        "button",
        {
          type: "button",
          class: "category-card",
          style: `--cat: ${tokens.color}; --cat-bg: ${tokens.bg};`,
          "aria-label": `Start ${cat.label} round`,
          onClick: () => {
            SOUNDS.tap();
            startRound(cat);
          },
        },
        el("div", { class: "emoji-tile" }, cat.emoji),
        el(
          "div",
          { class: "text-block" },
          el("div", { class: "label" }, cat.label),
          el("div", { class: "meta" }, meta),
        ),
        el("div", { class: "chev" }, "›"),
      ),
    );
  }
  card.appendChild(grid);
}

// ──────────────────────────────────────────────────────────────
// QUIZ
// ──────────────────────────────────────────────────────────────

function startRound(cat) {
  state.activeCategory = cat;
  state.round = getRandomQuestions(cat.id, 10);
  state.idx = 0;
  state.picked = null;
  state.score = 0;
  state.feedback = null;
  state.isAdvancing = false;
  state.screen = "quiz";
  render();
}

function renderQuiz(card) {
  const cat = state.activeCategory;
  if (!cat) {
    // Defensive — shouldn't happen.
    state.screen = "category";
    render();
    return;
  }
  const tokens = CATEGORY_TOKENS[cat.id];
  card.style.setProperty("--cat", tokens.color);
  card.style.setProperty("--cat-bg", tokens.bg);

  const q = state.round[state.idx];

  // Top row
  const top = el(
    "div",
    { class: "quiz-top" },
    el(
      "button",
      {
        type: "button",
        class: "back-btn",
        "aria-label": "Quit round",
        onClick: () => {
          SOUNDS.tap();
          state.confirmQuit = true;
          renderModals();
        },
      },
      "← Quit",
    ),
    el("div", { class: "pill badge" }, `${cat.emoji} ${cat.label}`),
    el("div", { class: "pill score-pill" }, `⭐ ${state.score}`),
  );
  card.appendChild(top);

  // Progress
  const pct = ((state.idx + (state.picked != null ? 1 : 0)) / state.round.length) * 100;
  card.appendChild(
    el(
      "div",
      { class: "progress-block" },
      el("div", { class: "progress-track" }, el("div", { class: "progress-fill", style: `width: ${pct}%;` })),
      el(
        "div",
        { class: "progress-label" },
        "Question ",
        el("strong", {}, String(state.idx + 1)),
        ` of ${state.round.length}`,
      ),
    ),
  );

  // Question card
  card.appendChild(
    el(
      "div",
      { class: "question-card" },
      q.emoji ? el("div", { class: "q-emoji", "aria-hidden": "true" }, q.emoji) : null,
      el("div", { class: "q-text" }, q.question),
    ),
  );

  // Options
  const opts = el("div", { class: "options" });
  const letters = ["A", "B", "C", "D"];
  q.options.forEach((opt, i) => {
    const classes = ["option"];
    let icon = "";
    if (state.picked != null) {
      const isCorrect = i === q.correctIndex;
      if (isCorrect) {
        classes.push("is-correct");
        icon = "✅";
      } else if (i === state.picked) {
        classes.push("is-wrong");
        icon = "❌";
      } else {
        classes.push("is-dim");
      }
    }
    opts.appendChild(
      el(
        "button",
        {
          type: "button",
          class: classes.join(" "),
          disabled: state.picked != null,
          "aria-label": `Option ${letters[i]}: ${opt}`,
          onClick: () => handleAnswer(i),
        },
        el("span", { class: "letter" }, letters[i]),
        el("span", { class: "opt-text" }, opt),
        el("span", { class: "opt-icon" }, icon),
      ),
    );
  });
  card.appendChild(opts);

  // Feedback toast (rendered outside .card for fixed positioning fidelity).
  if (state.feedback) {
    const toast = el(
      "div",
      { class: `feedback-toast${state.feedback.kind === "wrong" ? " is-wrong" : ""}`, role: "status" },
      state.feedback.message,
    );
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), AUTO_ADVANCE_MS - 100);
  }
}

function handleAnswer(pickedIndex) {
  if (state.picked != null || state.isAdvancing) return;
  const q = state.round[state.idx];
  const correct = pickedIndex === q.correctIndex;

  state.picked = pickedIndex;
  if (correct) {
    state.score += 1;
    state.feedback = { kind: "correct", message: CORRECT_CHEERS[Math.floor(Math.random() * CORRECT_CHEERS.length)] };
    SOUNDS.correct();
    burstConfetti();
  } else {
    state.feedback = {
      kind: "wrong",
      message: `Not quite — the answer is ${q.options[q.correctIndex]}.`,
    };
    SOUNDS.wrong();
    if (!prefersReducedMotion) {
      const cardEl = app.querySelector(".card");
      if (cardEl) {
        cardEl.classList.add("shake");
        setTimeout(() => cardEl.classList.remove("shake"), 420);
      }
    }
  }

  render();

  state.isAdvancing = true;
  setTimeout(() => {
    state.isAdvancing = false;
    if (state.idx + 1 >= state.round.length) {
      finishRound();
    } else {
      state.idx += 1;
      state.picked = null;
      state.feedback = null;
      render();
    }
  }, AUTO_ADVANCE_MS);
}

function finishRound() {
  const cid = state.activeCategory.id;
  const prev = bestFor(cid);
  state.lastScore = state.score;
  state.isNewBest = state.score > prev;
  if (state.isNewBest) {
    state.bests = { ...state.bests, [cid]: state.score };
    lsSet(STORAGE.highScores, state.bests);
  }
  const played = (lsGet(STORAGE.roundsPlayed, 0) || 0) + 1;
  lsSet(STORAGE.roundsPlayed, played);

  state.screen = "result";
  state.picked = null;
  state.feedback = null;
  render();

  // Win jingle on the high bands.
  if (state.score >= 7) {
    SOUNDS.win();
  }
}

// ──────────────────────────────────────────────────────────────
// RESULT
// ──────────────────────────────────────────────────────────────

function renderResult(card) {
  const cat = state.activeCategory;
  const score = state.lastScore;
  const band = RESULT_BANDS.find((b) => score >= b.min);

  const result = el("div", { class: "result" });

  // Stars
  const stars = el("div", { class: "result-stars" });
  for (let i = 0; i < 3; i++) {
    stars.appendChild(
      el(
        "span",
        { class: `star${i < band.stars ? " is-filled" : ""}`, "aria-hidden": "true" },
        "★",
      ),
    );
  }
  result.appendChild(stars);
  result.appendChild(el("h2", { class: "result-headline" }, band.headline));
  result.appendChild(el("p", { class: "result-subline" }, band.subline));

  result.appendChild(
    el(
      "div",
      { class: "score-chip" },
      "You got ",
      el("span", { class: "big" }, String(score)),
      " out of 10 right!",
    ),
  );

  if (state.isNewBest && score > 0) {
    result.appendChild(el("div", { class: "new-best" }, "✨ New best score!"));
  }

  if (cat) {
    const name = (state.name || "").trim() || "Player";
    result.appendChild(el("div", { class: "result-meta" }, `${cat.emoji} ${cat.label} · ${name}`));
  }

  const actions = el("div", { class: "result-actions" });
  actions.appendChild(
    stackedBtn("Play again 🔁", () => {
      if (cat) startRound(cat);
    }),
  );
  actions.appendChild(
    stackedBtn("Pick new topic 📚", () => {
      state.screen = "category";
      render();
    }, { variant: "secondary" }),
  );
  actions.appendChild(
    stackedBtn("Home 🏠", () => {
      state.screen = "home";
      render();
    }, { variant: "soft" }),
  );
  result.appendChild(actions);

  card.appendChild(result);

  if (score >= 7) burstConfetti(48);
}

// ──────────────────────────────────────────────────────────────
// MODALS
// ──────────────────────────────────────────────────────────────

function renderQuitModal() {
  const scrim = el(
    "div",
    {
      class: "scrim",
      onClick: (e) => {
        if (e.target === e.currentTarget) {
          state.confirmQuit = false;
          renderModals();
        }
      },
    },
    el(
      "div",
      { class: "modal quit", role: "dialog", "aria-modal": "true", "aria-labelledby": "quit-title" },
      el("h3", { id: "quit-title", class: "modal-title" }, "Leave the quiz?"),
      el("p", { class: "modal-body" }, "Your progress in this round will be lost."),
      el(
        "div",
        { class: "modal-actions" },
        stackedBtn("Keep playing", () => {
          state.confirmQuit = false;
          renderModals();
        }),
        stackedBtn("Leave", () => {
          state.confirmQuit = false;
          state.screen = "home";
          state.activeCategory = null;
          state.round = [];
          state.idx = 0;
          state.picked = null;
          state.score = 0;
          render();
        }, { variant: "soft" }),
      ),
    ),
  );
  modalRoot.appendChild(scrim);
}

function renderSettingsModal() {
  const scrim = el(
    "div",
    {
      class: "scrim",
      onClick: (e) => {
        if (e.target === e.currentTarget) {
          state.showSettings = false;
          renderModals();
        }
      },
    },
    el(
      "div",
      { class: "modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "settings-title" },
      el("h3", { id: "settings-title", class: "modal-title" }, "Settings"),
      el(
        "div",
        { class: "modal-row" },
        el("span", { class: "label" }, "Sounds"),
        soundsToggle(),
      ),
      stackedBtn("Reset progress", () => {
        if (confirm("Reset all progress, name, and high scores?")) {
          lsResetAll();
          state.name = "";
          state.bests = {};
          state.muted = false;
          state.showSettings = false;
          state.screen = "home";
          render();
        }
      }, { variant: "soft" }),
      el("p", { class: "credit" }, "Made for curious kids 💛"),
      stackedBtn("Close", () => {
        state.showSettings = false;
        renderModals();
      }),
    ),
  );
  modalRoot.appendChild(scrim);
}

function soundsToggle() {
  const t = el(
    "button",
    {
      type: "button",
      class: `toggle${!state.muted ? " is-on" : ""}`,
      role: "switch",
      "aria-checked": String(!state.muted),
      "aria-label": state.muted ? "Turn sounds on" : "Turn sounds off",
      onClick: () => {
        state.muted = !state.muted;
        lsSet(STORAGE.muted, state.muted);
        renderModals();
        // Re-render home in background so the mute icon updates if visible.
        if (state.screen === "home") render();
      },
    },
    el("span", { class: "knob-label on" }, "On"),
    el("span", { class: "knob-label off" }, "Off"),
    el("span", { class: "knob" }),
  );
  return t;
}

// ──────────────────────────────────────────────────────────────
// Confetti
// ──────────────────────────────────────────────────────────────

const CONFETTI_COLORS = ["#FF8A3D", "#3DBEC1", "#4FCB8A", "#FFD166", "#FF6B6B"];

function burstConfetti(count = 32) {
  if (prefersReducedMotion) return;
  for (let i = 0; i < count; i++) {
    const shape = ["square", "circle", "rect"][Math.floor(Math.random() * 3)];
    const piece = el("div", {
      class: `confetti-piece ${shape}`,
      style: [
        `left: ${Math.random() * 100}%`,
        `background: ${CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]}`,
        `--dur: ${(0.9 + Math.random() * 0.6).toFixed(2)}s`,
        `--delay: ${(Math.random() * 0.15).toFixed(2)}s`,
        `transform: rotate(${Math.floor(Math.random() * 360)}deg)`,
      ].join("; "),
    });
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 1800);
  }
}

// ──────────────────────────────────────────────────────────────
// Keyboard support (1–4 keys / A–D keys to answer)
// ──────────────────────────────────────────────────────────────

document.addEventListener("keydown", (e) => {
  if (state.screen !== "quiz" || state.picked != null) return;
  const map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3, A: 0, B: 1, C: 2, D: 3 };
  if (map[e.key] != null) {
    e.preventDefault();
    handleAnswer(map[e.key]);
  }
});

// ──────────────────────────────────────────────────────────────
// Boot
// ──────────────────────────────────────────────────────────────

render();
