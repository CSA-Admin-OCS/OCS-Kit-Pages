// Entry point for the Education home page (/education/). Each component has its own module; all of them start here.
import { initMotion, motion } from './motion.js';
import { initNav } from './nav.js';
import { initReveal } from './reveal.js';
import { initRole } from './role.js';
import { initIntro } from './intro.js';
import { initShowcase } from './showcase.js';
import { initAccordion } from './accordion.js';
import { initCloud } from './cloud.js';
import { initCylinder } from './cylinder.js';
import { initSound } from './sound.js';

const root = document.getElementById('education-home');

/** The theme may wrap the page in padding; line the page up with the window's top-left corner so it runs edge to edge. */
function align() {
    root.classList.add('ocs-home-1');
    const top = root.getBoundingClientRect().top + window.scrollY;
    if (top > 0.5) root.style.marginTop = `${-Math.round(top)}px`;
    const left = root.getBoundingClientRect().left;
    if (Math.abs(left) > 1) root.style.marginLeft = `calc(50% - 50vw - ${Math.round(left)}px)`;
}

if (root) {
    root.classList.add('is-js');
    align();
    await initMotion();                                           // GSAP + ScrollTrigger for the carousel, reveals and cloud (not for reduced motion)
    if (motion.ready) root.classList.add('is-gsap');
    let timer = 0;
    window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(align, 150); });
    initNav(root);
    initIntro(root);                                              // the WebGL scene: hero, ring, words and headline
    initShowcase(root);                                           // the pinned carousel comes right after it
    initAccordion(root);
    initCloud(root);
    initCylinder(root);
    initReveal(root);
    initRole(root);
    initSound(root);
    if (motion.ready) {
        motion.ScrollTrigger.sort();                              // triggers in page order, then measure them all with the pin in place
        motion.ScrollTrigger.refresh();
        // the page's height depends on fonts, so measure every pin and trigger again once they are in, and once everything has loaded
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => motion.ScrollTrigger.refresh());
        window.addEventListener('load', () => motion.ScrollTrigger.refresh());
    }
}
