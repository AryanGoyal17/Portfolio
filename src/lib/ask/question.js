/** Allowed length of a question, the same as in api/ask.js. */
export const QUESTION_LENGTH = { min: 3, max: 200 };

/** A typed question without extra spaces, or null when it is too short or too long to ask. */
export function cleanQuestion(text) {
  const question = text.replace(/\s+/g, ' ').trim();
  const { min, max } = QUESTION_LENGTH;
  return question.length >= min && question.length <= max ? question : null;
}
