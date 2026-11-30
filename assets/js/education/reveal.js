// Scroll-in: headings, paragraphs and cards rise 24px and fade in as they reach 85% of the way down the window, a little after
// their neighbours (0.08s apart). They always finish: the fade is a timed animation started by the scroll, never a position
// that can be left half-way. Scrolling back above them hides them again, so the page plays in reverse too.
import { motion } from './motion.js';

export function initReveal(root) {
    const nodes = Array.from(root.querySelectorAll('[data-reveal]'));
    if (!nodes.length || !motion.ready) return;                   // without the motion engine (or with reduced motion) everything just shows
    const { gsap, ScrollTrigger } = motion;
    gsap.set(nodes, { opacity: 0, y: 24 });
    ScrollTrigger.batch(nodes, {
        start: 'top 85%',
        interval: 0.1,                                            // things that arrive together are revealed together, staggered
        batchMax: 6,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, overwrite: true }),
        onLeaveBack: (batch) => gsap.to(batch, { opacity: 0, y: 24, duration: 0.35, ease: 'power2.in', stagger: 0.04, overwrite: true }),
    });
}
