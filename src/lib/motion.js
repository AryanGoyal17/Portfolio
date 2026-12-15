// Motion constants for GSAP, matching the CSS variables in tokens.css and the Motion table
// in docs/design-system/README.md. Keep both in sync by hand.
// From the single registration point, so CustomEase is registered before the eases below.
import { CustomEase } from '@/lib/gsap.js';

CustomEase.create('standard', '0.2, 0, 0, 1'); // --ease-standard
CustomEase.create('snap', '0.34, 1.4, 0.64, 1'); // --ease-snap (slight overshoot)

/** Durations in seconds (GSAP units): --dur-fast, --dur-base, --dur-slow, --dur-scan. */
export const DUR = { fast: 0.15, base: 0.25, slow: 0.4, scan: 1.2 };

/** Ease names for GSAP tweens, e.g. gsap.to(el, { ease: EASE.standard }). */
export const EASE = { standard: 'standard', snap: 'snap' };
