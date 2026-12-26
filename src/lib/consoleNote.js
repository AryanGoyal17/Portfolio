import { links } from '@/data/links.js';
import { site } from '@/data/site.js';

/**
 * One line in the browser console of the live site, with a link to the code. Only the text gets
 * the detection tag's colours: the address keeps the console's own, so it reads on a light and a
 * dark console and stays clickable.
 */
export function showConsoleNote() {
  if (!import.meta.env.PROD) return;

  // Console styles cannot use CSS variables, so the values are read from the page.
  const styles = getComputedStyle(document.documentElement);
  const read = (name) => styles.getPropertyValue(name).trim();
  const tag = [
    `background: ${read('--accent')}`,
    `color: ${read('--on-accent')}`,
    `font-family: ${read('--font-mono')}`,
    'padding: 1px 5px',
  ].join('; ');

  console.log(`%c${site.consoleNote}%c ${links.repo}`, tag, '');
}
