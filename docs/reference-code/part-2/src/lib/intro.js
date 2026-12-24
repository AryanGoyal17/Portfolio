// Lets the hero scan wait for the opening animation. Whoever finishes or skips the intro
// calls finishIntro(); useHeroScan awaits introDone before it starts.
const FLAG = 'introPlayed';

let resolveIntro;
export const introDone = new Promise((resolve) => {
  resolveIntro = resolve;
});

/** Play once per tab, never under reduced motion, never when a link targets a section. */
export function shouldPlayIntro() {
  if (window.location.hash) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return window.sessionStorage.getItem(FLAG) !== 'true';
  } catch {
    return false;
  }
}

export function finishIntro() {
  try {
    window.sessionStorage.setItem(FLAG, 'true');
  } catch {
    // Storage unavailable: nothing to remember.
  }
  resolveIntro();
}
