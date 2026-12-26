import { preparedAnswers } from '../../data/answers.js';

const MIN_SCORE = 1;

/** The words of a question, lowercase, to compare with the keywords in answers.js. */
export function getWords(question) {
  return new Set(question.toLowerCase().match(/[a-z0-9+]+/g) ?? []);
}

/** The prepared answer to exactly this question, or null. */
export function findExactAnswer(question) {
  const text = question.trim().toLowerCase();
  return preparedAnswers.find((item) => item.question.toLowerCase() === text) ?? null;
}

/** Best prepared answer for a typed question, or null when nothing matches. */
export function findPreparedAnswer(question) {
  const exact = findExactAnswer(question);
  if (exact) return exact;

  const words = getWords(question);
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
