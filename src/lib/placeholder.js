/** True for data that is not filled in yet, such as "[email]" in links.js. */
export function isPlaceholder(value) {
  return Boolean(value?.startsWith('['));
}
