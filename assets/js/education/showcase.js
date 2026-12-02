// The carousel of Student / Teacher / Admin views. Its stage is pinned (GSAP ScrollTrigger, on the page's native scroll) for a short
// stretch (LEN, in % of a screen height) while vertical scroll becomes horizontal travel across the cards, snapping to each one. The active card is full
// size and opaque, the others 94% and 50%; the "1 / 3" counter and the arrows follow the same position, and the arrows scroll the
// page to the matching spot. Without the script (or with reduced motion) it is a plain section with a swipeable row.
import { motion, scrollToY } from './motion.js';
import { clamp, lerp } from './util.js';

const LEN = 20;                                               // how long the stage stays pinned, in % of a screen height (short: the page is meant to be quick to scroll)

export function initShowcase(root) {
    const scene = root.querySelector('[data-scene]');
    if (!scene) return;
    const stage = scene.querySelector('[data-pin]');
    const track = scene.querySelector('[data-track]');
    const cards = Array.from(scene.querySelectorAll('[data-card]'));
    const pager = scene.querySelector('[data-pager]');
    const prev = scene.querySelector('[data-prev]');
    const next = scene.querySelector('[data-next]');
    const last = cards.length - 1;

    const setPager = (index) => {
        pager.textContent = `${index + 1} / ${cards.length}`;
        prev.disabled = index <= 0;
        next.disabled = index >= last;
    };

    // ---------------------------------------------------------------- the plain version
    if (!motion.ready) {
        const step = () => (cards[0].offsetWidth || 300) + parseFloat(getComputedStyle(track).columnGap || 24);
        const current = () => clamp(Math.round(track.scrollLeft / step()), 0, last);
        prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'auto' }));
        next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'auto' }));
        track.addEventListener('scroll', () => setPager(current()), { passive: true });
        setPager(0);
        return;
    }

    // ---------------------------------------------------------------- the pinned, scrubbed version
    const { gsap, ScrollTrigger } = motion;
    scene.classList.add('is-live');
    let step = 0;
    const measure = () => { step = cards[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 24); };
    measure();

    const setters = cards.map((card) => ({ x: gsap.quickSetter(card, 'scaleX'), y: gsap.quickSetter(card, 'scaleY'), opacity: gsap.quickSetter(card, 'opacity') }));
    let shown = -1;
    const paintCards = (position) => {
        cards.forEach((_, i) => {
            const near = clamp(1 - Math.abs(i - position), 0, 1);
            const scale = 0.94 + 0.06 * near;
            setters[i].x(scale);
            setters[i].y(scale);
            setters[i].opacity(0.5 + 0.5 * near);
        });
        const index = Math.round(position);
        if (index !== shown) { shown = index; setPager(index); }
    };

    const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: `+=${LEN}%`,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 1,
            invalidateOnRefresh: true,
            snap: { snapTo: 1 / last, duration: 0.4, ease: 'power2.inOut', inertia: false },
        },
        onUpdate: () => paintCards(timeline.progress() * last),
    });
    timeline.fromTo(track, { x: 0 }, { x: () => -last * step, duration: 1 }, 0);
    paintCards(0);
    ScrollTrigger.addEventListener('refreshInit', measure);

    // ---------------------------------------------------------------- the arrows and the pager
    const trigger = timeline.scrollTrigger;
    const current = () => Math.round(trigger.progress * last);
    const go = (index) => scrollToY(lerp(trigger.start, trigger.end, last ? clamp(index, 0, last) / last : 0));
    prev.addEventListener('click', () => go(current() - 1));
    next.addEventListener('click', () => go(current() + 1));
    cards.forEach((card, i) => card.addEventListener('click', () => { if (i !== current()) go(i); }));
}
