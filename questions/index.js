// BrainyBuddy — Question loader & random sampler.
// Exposes pools by category and a getRandomQuestions(category, count) helper
// that uses Fisher–Yates shuffle to return `count` unique questions from the pool.

import { generalKnowledgeQuestions } from "./general_knowledge.js";
import { mathQuestions } from "./math.js";
import { scienceQuestions } from "./science.js";
import { indiaQuestions } from "./india.js";

export const CATEGORIES = {
  general_knowledge: {
    id: "general_knowledge",
    label: "General Knowledge",
    emoji: "🌍",
    pool: generalKnowledgeQuestions,
  },
  math: {
    id: "math",
    label: "Math",
    emoji: "➕",
    pool: mathQuestions,
  },
  science: {
    id: "science",
    label: "Science & Nature",
    emoji: "🔬",
    pool: scienceQuestions,
  },
  india: {
    id: "india",
    label: "India",
    emoji: "🇮🇳",
    pool: indiaQuestions,
  },
};

// Fisher–Yates in-place shuffle on a *copy* of the array.
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Return `count` unique random questions from the given category's pool.
 * Also shuffles the option order of each returned question so the correct
 * answer isn't always in the same position. The returned question objects
 * are clones — the original pool is never mutated.
 *
 * @param {keyof typeof CATEGORIES} categoryId
 * @param {number} count  default 10
 */
export function getRandomQuestions(categoryId, count = 10) {
  const category = CATEGORIES[categoryId];
  if (!category) throw new Error(`Unknown category: ${categoryId}`);
  if (count > category.pool.length) {
    throw new Error(`Requested ${count} but pool only has ${category.pool.length}`);
  }

  const picked = shuffle(category.pool).slice(0, count);

  return picked.map((q) => {
    // Shuffle options while keeping track of which one is correct.
    const indexed = q.options.map((opt, i) => ({ opt, isCorrect: i === q.correctIndex }));
    const shuffledOpts = shuffle(indexed);
    return {
      ...q,
      options: shuffledOpts.map((x) => x.opt),
      correctIndex: shuffledOpts.findIndex((x) => x.isCorrect),
    };
  });
}
