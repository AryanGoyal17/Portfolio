import { preparedAnswers } from '../../data/answers.js';
import { getWords } from './prepared.js';

const MAX_FOLLOW_UPS = 2;

/**
 * Up to two prepared questions that share a source with this answer or a keyword with its
 * question, apart from the one just answered.
 *
 * @param {string} question
 * @param {import('./askQuestion.js').AskResult} result
 */
export function getFollowUps(question, { answer, sources }) {
  const words = getWords(question);
  return preparedAnswers
    .filter(
      (other) =>
        other.answer !== answer &&
        (other.sources.some((id) => sources.includes(id)) ||
          other.keywords.some((keyword) => words.has(keyword))),
    )
    .slice(0, MAX_FOLLOW_UPS)
    .map((other) => other.question);
}
