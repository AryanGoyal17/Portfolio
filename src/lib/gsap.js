// Single place where GSAP plugins are registered. Import gsap and its plugins from here
// (not from 'gsap' directly) so registration has always happened first.
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger, Flip, CustomEase);

export { gsap, ScrollTrigger, Flip, CustomEase, useGSAP };
