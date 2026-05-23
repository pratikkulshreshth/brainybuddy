# BrainyBuddy — Sound Effects

For v1, BrainyBuddy uses synthesized tones via the Web Audio API
(see `SOUNDS` in `app.js`). No mp3 files are required to ship.

If you'd like to swap in real audio files later, drop royalty-free clips
here using these exact filenames:

- `correct.mp3` — short positive chime (<2s). Plays on a correct answer.
- `wrong.mp3` — gentle "uh-oh" tone (<2s). Plays on a wrong answer.
- `win.mp3` — short victory jingle (<2s). Plays on the Result screen when score ≥ 7.

Good free sources: [Pixabay sounds](https://pixabay.com/sound-effects/),
[freesound.org](https://freesound.org/), [Mixkit](https://mixkit.co/free-sound-effects/).

## How to wire them in

Replace each method in the `SOUNDS` object in `app.js` with an `<audio>`
playback, e.g.:

```js
const correctAudio = new Audio("./assets/sounds/correct.mp3");
const SOUNDS = {
  correct() {
    if (state.muted) return;
    correctAudio.currentTime = 0;
    correctAudio.play().catch(() => {});
  },
  // …same pattern for wrong, win, tap…
};
```

Audio still must only start after the first user tap (browser autoplay
policy) — the existing flow already guarantees this since every sound
fires from a click/keypress handler.
