// Hero background: a fine starfield with three depths, a denser drift of stars toward the lower right, a slow twinkle and a
// little parallax from the pointer and the scroll.
import { motion } from './motion.js';
import { clamp, fitCanvas, gauss, onResize, reducedMotion, seeded, whileVisible } from './util.js';

export function initStars(root) {
    const canvas = root.querySelector('[data-stars]');
    if (!canvas) return;
    const hero = canvas.parentElement;
    const rnd = seeded(7);
    let ctx, W, H, stars = [];
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const build = () => {
        const count = Math.round(clamp((W * H) / 1050, 380, 1700));
        stars = Array.from({ length: count }, () => {
            const band = rnd() < 0.45;                                   // a loose band of stars sweeping up from the lower left
            const t = rnd();
            const x = band ? W * (0.1 + 0.9 * t) + gauss(rnd) * W * 0.09 : rnd() * W;
            const y = band ? H * (1.0 - 0.55 * t) + gauss(rnd) * H * 0.1 : rnd() * H;
            const r = rnd();
            const layer = r < 0.6 ? 0 : (r < 0.9 ? 1 : 2);
            const size = layer === 0 ? 0.8 + rnd() * 0.6 : (layer === 1 ? 1.2 + rnd() * 0.9 : 1.8 + rnd() * 1.1);
            return { x, y, layer, size, alpha: 0.45 + rnd() * 0.55, speed: 0.5 + rnd() * 1.6, phase: rnd() * 6.28, soft: layer === 2 && rnd() < 0.3 };
        });
    };

    const draw = (time) => {
        ctx.clearRect(0, 0, W, H);
        pointer.x += (pointer.tx - pointer.x) * 0.05;
        pointer.y += (pointer.ty - pointer.y) * 0.05;
        const scroll = motion.lenis ? motion.lenis.scroll : window.scrollY;
        ctx.fillStyle = '#fff';
        for (const s of stars) {
            const depth = 0.4 + s.layer * 0.8;
            const x = s.x + pointer.x * 10 * depth;
            const y = s.y + pointer.y * 8 * depth - scroll * 0.05 * depth;
            const twinkle = reducedMotion() ? 1 : 0.7 + 0.3 * Math.sin(time * s.speed + s.phase);
            ctx.globalAlpha = s.alpha * twinkle;
            if (s.soft) {
                const g = ctx.createRadialGradient(x, y, 0, x, y, s.size * 2.2);
                g.addColorStop(0, 'rgba(255,255,255,0.9)');
                g.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = g;
                ctx.fillRect(x - s.size * 2.2, y - s.size * 2.2, s.size * 4.4, s.size * 4.4);
                ctx.fillStyle = '#fff';
            } else if (s.size < 1.3) {
                ctx.fillRect(x, y, s.size, s.size);
            } else {
                ctx.beginPath();
                ctx.arc(x, y, s.size / 2, 0, 6.283);
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1;
    };

    const loop = whileVisible(hero, draw);
    onResize(hero, () => { ({ ctx, w: W, h: H } = fitCanvas(canvas, 2)); build(); loop.redraw(); });
    if (!reducedMotion()) {
        hero.addEventListener('pointermove', (event) => {
            const r = hero.getBoundingClientRect();
            pointer.tx = (event.clientX - r.left) / r.width - 0.5;
            pointer.ty = (event.clientY - r.top) / r.height - 0.5;
        }, { passive: true });
    }
}
