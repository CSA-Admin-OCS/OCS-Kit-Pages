// Portfolio project cards lean a few degrees toward the pointer (the stylesheet reads --tilt-x / --tilt-y) and level out when it
// leaves. Only for a mouse or pen on a device that can hover, and never with reduced motion.
import { $$, calm } from './app.js';

const MAX = 5;                                          // degrees

export function initTilt(root) {
    if (calm || !window.matchMedia('(hover: hover)').matches) return;
    $$('[data-vanilla-tilt] .ocs__vanilla-project', root).forEach((card) => {
        let frame = 0;
        card.addEventListener('pointermove', (event) => {
            if (event.pointerType === 'touch') return;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const rect = card.getBoundingClientRect();
                const px = (event.clientX - rect.left) / rect.width - 0.5;     // -0.5 .. 0.5
                const py = (event.clientY - rect.top) / rect.height - 0.5;
                card.style.setProperty('--tilt-y', `${(px * MAX * 2).toFixed(2)}deg`);
                card.style.setProperty('--tilt-x', `${(-py * MAX * 2).toFixed(2)}deg`);
            });
        });
        card.addEventListener('pointerleave', () => {
            cancelAnimationFrame(frame);
            card.style.setProperty('--tilt-x', '0deg');
            card.style.setProperty('--tilt-y', '0deg');
        });
    });
}
