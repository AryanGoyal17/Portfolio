// Answers a question: the AI first, the prepared answers as the backup.
// Spec: "Order of attempts" in docs/design-spec-part-2.md section 7.
import { site } from '../../data/site.js';
import { findExactAnswer, findPreparedAnswer } from './prepared.js';

/** In ms. A little longer than api/ask.js waits for Gemini, so its own error arrives first. */
const TIMEOUT = 11000;

/**
 * AI answers of this page view, by question. Only those: after a failure, asking again has to
 * try again.
 *
 * @type {Map<string, AskResult>}
 */
const remembered = new Map();

/**
 * @typedef {object} AskResult
 * @property {string} answer    Plain text.
 * @property {string[]} sources Ids from getSources().
 * @property {'ai' | 'prepared' | 'none'} kind  "none": nothing matched, `answer` says so.
 */

/** @returns {AskResult} */
function toResult({ answer, sources }) {
  return { answer, sources, kind: 'prepared' };
}

/** @returns {Promise<AskResult>} Rejects on anything but a complete answer. */
async function askAi(question, signal) {
  const response = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT)]),
  });
  if (response.status !== 200) throw new Error(`/api/ask: ${response.status}`);
  const { answer, sources } = await response.json();
  if (typeof answer !== 'string' || !answer || !Array.isArray(sources)) {
    throw new Error('/api/ask: incomplete answer');
  }
  return { answer, sources, kind: 'ai' };
}

/**
 * The answer that needs no request, or null: a prepared question word for word, or one the AI
 * has already answered.
 *
 * @param {string} question
 * @returns {AskResult | null}
 */
export function getKnownAnswer(question) {
  const exact = findExactAnswer(question);
  if (exact) return toResult(exact);
  return remembered.get(question.toLowerCase()) ?? null;
}

/**
 * Never rejects. After a cancel it still gives a result, for nobody: check the signal first.
 *
 * @param {string} question From cleanQuestion().
 * @param {AbortSignal} signal Cancels the request.
 * @returns {Promise<AskResult>}
 */
export async function askQuestion(question, signal) {
  const known = getKnownAnswer(question);
  if (known) return known;

  try {
    const result = await askAi(question, signal);
    remembered.set(question.toLowerCase(), result);
    return result;
  } catch {
    const prepared = findPreparedAnswer(question);
    if (prepared) return toResult(prepared);
    return { answer: site.palette.ask.fallback, sources: [], kind: 'none' };
  }
}
