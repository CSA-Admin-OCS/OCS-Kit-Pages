// The page's motion engine for everything below the intro: GSAP and its ScrollTrigger (the carousel's pin, the reveals, the cloud).
// The page scrolls natively: the intro smooths its own progress inside the scene instead (see intro.js). It is loaded with a dynamic
// import, so if the vendor file is missing the page still works as a plain, readable page. Nothing starts for reduced motion.
import { reducedMotion } from './util.js';

export const motion = { ready: false, gsap: null, ScrollTrigger: null };

export async function initMotion() {
    if (motion.ready || reducedMotion()) return motion;
    try {
        const { gsap, ScrollTrigger } = await import('../vendor/education-motion.js');
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.config({ ignoreMobileResize: true });          // the phone's address bar sliding away must not re-measure the page
        Object.assign(motion, { ready: true, gsap, ScrollTrigger });
    } catch (error) {
        console.warn('Education page: scroll animation is unavailable, showing the plain page.', error);
    }
    return motion;
}

/** Scroll the window to a position, smoothly unless the visitor asked for less motion. */
export function scrollToY(y) {
    window.scrollTo({ top: Math.max(0, Math.round(y)), behavior: reducedMotion() ? 'auto' : 'smooth' });
}
