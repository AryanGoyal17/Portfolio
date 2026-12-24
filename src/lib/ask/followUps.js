import { preparedAnswers } from '../../data/answers.js';

const MAX_FOLLOW_UPS = 2;

function overlaps(listA, listB) {
  return listA.some((item) => listB.includes(item));
}

/** Up to two other prepared questions that share a source or a keyword with this answer. */
export function getFollowUps(prepared) {
  return preparedAnswers
    .filter(
      (other) =>
        other.id !== prepared.id &&
        (overlaps(other.sources, prepared.sources) || overlaps(other.keywords, prepared.keywords)),
    )
    .slice(0, MAX_FOLLOW_UPS)
    .map((other) => other.question);
}
