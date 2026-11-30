// A sparse swirl of white dots, taller than it is wide: dense in the middle, fading to the edges. It turns slowly and
// drifts a little as the page scrolls.
import { clamp, fitCanvas, gauss, isPhone, onResize, reducedMotion, seeded, whileVisible } from './util.js';

export function initCloud(root) {
    const canvas = root.querySelector('[data-cloud]');
    if (!canvas) return;
    const section = canvas.closest('section');
    const rnd = seeded(23);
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

    const draw = (time) => {
        ctx.clearRect(0, 0, W, H);
        const rect = section.getBoundingClientRect();
        const scroll = clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height));
        const radius = Math.min(H * 0.5, W * 0.46);
        const cx = W * (isPhone() ? 0.6 : 0.58);
        const cy = H * 0.5;
        const turn = time * 0.05 + scroll * 1.2;
        ctx.fillStyle = '#fff';
        for (const d of dots) {
            const a = d.theta + turn * (1.15 - d.r * 0.6);        // the middle turns faster than the edge
            const x = Math.cos(a) * d.r * 0.62;                    // 0.62: squeezed sideways, so the cloud is taller than wide
            const y = Math.sin(a) * d.r + d.lift;
            const fade = Math.pow(1 - d.r, 0.55);
            ctx.globalAlpha = d.alpha * (0.18 + 0.82 * fade);
            const s = d.size * (0.7 + 0.5 * fade);
            ctx.fillRect(cx + x * radius - s / 2, cy + y * radius - s / 2 - scroll * 30, s, s);
        }
        ctx.globalAlpha = 1;
    };

    const loop = whileVisible(section, draw);
    onResize(canvas, () => { ({ ctx, w: W, h: H } = fitCanvas(canvas, 2)); build(); loop.redraw(); });
    if (reducedMotion()) loop.redraw();
}
