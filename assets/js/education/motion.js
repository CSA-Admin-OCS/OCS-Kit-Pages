// The page's motion engine: Lenis (smooth scroll) driven by GSAP's ticker, and GSAP's ScrollTrigger. Every module that scrubs or
// pins something reads it from here. It is loaded with a dynamic import, so if the vendor file is missing the page still
// works as a plain, readable page instead of failing as a whole. Nothing starts when the visitor asks for reduced motion.
import { reducedMotion } from './util.js';

// How soft the scroll glide is: the share of the remaining distance covered each frame (at 60fps). THE number to tune by feel.
// Higher is snappier, lower is floatier. Measured after a wheel flick: at 0.11 the page has stopped about 0.85s after the wheel
// (0.09 takes about 1.1s and feels floaty, 0.14 about 0.65s and feels nearly direct). If 0.11 still drifts too long, raise it;
// if it feels twitchy, lower it toward 0.09. Wheel and touch both use it.
const GLIDE = 0.11;

export const motion = { ready: false, gsap: null, ScrollTrigger: null, lenis: null };

export async function initMotion() {
    if (motion.ready || reducedMotion()) return motion;
    try {
        const { gsap, ScrollTrigger, Lenis } = await import('../vendor/education-motion.js');
        gsap.registerPlugin(ScrollTrigger);
        ScrollTrigger.config({ ignoreMobileResize: true });          // the phone's address bar sliding away must not re-measure the page

        const lenis = new Lenis({
            lerp: GLIDE,                                             // the glide (see above)
            smoothWheel: true,                                       // mouse wheel and trackpad
            wheelMultiplier: 1,
            syncTouch: true,                                         // touch gets the same smoothing
            syncTouchLerp: GLIDE,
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
