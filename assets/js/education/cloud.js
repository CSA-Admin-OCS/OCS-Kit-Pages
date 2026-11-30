// A sparse swirl of white dots, taller than it is wide: dense in the middle, fading to the edges. It turns by scroll progress
// (a quarter turn, about 90 degrees, over the whole section) and drifts more slowly than the text beside it. It has no clock of
// its own: it is redrawn only when the scroll-linked animation moves, so it costs nothing while you are not scrolling.
import { motion } from './motion.js';
import { fitCanvas, gauss, isPhone, onResize, seeded } from './util.js';

export function initCloud(root) {
    const canvas = root.querySelector('[data-cloud]');
    if (!canvas) return;
    const section = canvas.closest('section');
    const rnd = seeded(23);
    const state = { turn: 0 };                                    // radians, set from the scroll progress
    let ctx, W, H, dots = [];

    const build = () => {
        const count = isPhone() ? 900 : 1700;
        dots = Array.from({ length: count }, () => {
            const r = Math.pow(rnd(), 0.72);
            const arm = rnd() < 0.5 ? 0 : Math.PI;
            const spread = rnd() < 0.28 ? 3.2 : 0.95;              // some dots are scattered through the whole disc, the rest follow two thick arms
            const theta = r * 4.4 + arm + gauss(rnd) * spread * (1 - r * 0.45);
            return { r, theta, size: 0.6 + rnd() * 1.5, alpha: 0.25 + rnd() * 0.75, lift: gauss(rnd) * 0.05 };
        });
    };

    const draw = () => {
        ctx.clearRect(0, 0, W, H);
        const radius = Math.min(H * 0.5, W * 0.46);
        const cx = W * (isPhone() ? 0.6 : 0.58);
        const cy = H * 0.5;
        ctx.fillStyle = '#fff';
        for (const d of dots) {
            const a = d.theta + state.turn * (1 - 0.3 * d.r);      // the middle turns a little further than the edge
            const x = Math.cos(a) * d.r * 0.62;                    // 0.62: squeezed sideways, so the cloud is taller than wide
            const y = Math.sin(a) * d.r + d.lift;
            const fade = Math.pow(1 - d.r, 0.55);
            ctx.globalAlpha = d.alpha * (0.18 + 0.82 * fade);
            const s = d.size * (0.7 + 0.5 * fade);
            ctx.fillRect(cx + x * radius - s / 2, cy + y * radius - s / 2, s, s);
        }
        ctx.globalAlpha = 1;
    };

    onResize(canvas, () => { ({ ctx, w: W, h: H } = fitCanvas(canvas, 2)); build(); draw(); });

    if (!motion.ready) return;
    const { gsap } = motion;
    const scrub = { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1 };
    gsap.to(state, { turn: Math.PI / 2, ease: 'none', onUpdate: draw, scrollTrigger: scrub });
    // the canvas slides down a little while the page scrolls up, so it seems to move more slowly than the text: a parallax
    gsap.fromTo(canvas, { y: -90 }, { y: 90, ease: 'none', scrollTrigger: scrub });
}
