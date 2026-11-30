// The page's motion engine: Lenis (smooth scroll) driven by GSAP's ticker, and GSAP's ScrollTrigger. Every module that scrubs or
// pins something reads it from here. It is loaded with a dynamic import, so if the vendor file is missing the page still
// works as a plain, readable page instead of failing as a whole. Nothing starts when the visitor asks for reduced motion.
import { reducedMotion } from './util.js';

export const motion = { ready: false, gsap: null, ScrollTrigger: null, lenis: null };

export async function initMotion() {
    if (motion.ready || reducedMotion()) return motion;
    try {
        const { gsap, ScrollTrigger, Lenis } = await import('../vendor/education-motion.js');
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.config({ ignoreMobileResize: true });          // the phone's address bar sliding away must not re-measure the page

        const lenis = new Lenis({
            lerp: 0.09,                                              // how much of the remaining distance each frame covers: the glide
            smoothWheel: true,                                       // mouse wheel and trackpad
            wheelMultiplier: 1,
            syncTouch: true,                                         // touch gets the same smoothing
            syncTouchLerp: 0.09,
            autoRaf: false,                                          // GSAP's ticker drives it, below
        });
        lenis.on('scroll', ScrollTrigger.update);                    // scroll-linked animations follow the smoothed position
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);                                 // never skip ahead after a slow frame: keep scroll and animation in step

        Object.assign(motion, { ready: true, gsap, ScrollTrigger, lenis });
    } catch (error) {
        console.warn('Education page: smooth scrolling is unavailable, showing the plain page.', error);
    }
    return motion;
}

/** Scroll the page to a position (or element) with the smooth scroller when it is running. */
export function scrollTo(target, options = {}) {
    if (motion.lenis) { motion.lenis.scrollTo(target, { duration: 1.2, ...options }); return; }
    const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y, behavior: reducedMotion() ? 'auto' : 'smooth' });
}
