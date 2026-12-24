import { preparedAnswers } from '../../data/answers.js';

const MIN_SCORE = 1;

/** Best prepared answer for a typed question, or null when nothing matches. */
export function findPreparedAnswer(question) {
  const text = question.trim().toLowerCase();
  const exact = preparedAnswers.find((item) => item.question.toLowerCase() === text);
  if (exact) return exact;

  const words = new Set(text.match(/[a-z0-9+]+/g) ?? []);
  let best = null;
  let bestScore = 0;
  preparedAnswers.forEach((item) => {
    const score = item.keywords.filter((keyword) => words.has(keyword)).length;
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  });
  return bestScore >= MIN_SCORE ? best : null;
}
