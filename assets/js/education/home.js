// Entry point for the Education home page (/education/). Each component has its own module; all of them start here.
import { initNav } from './nav.js';
import { initReveal } from './reveal.js';
import { initRole } from './role.js';
import { initStars } from './starfield.js';
import { initScene } from './scene.js';
import { initAccordion } from './accordion.js';
import { initCloud } from './cloud.js';
import { initCylinder } from './cylinder.js';
import { initSound } from './sound.js';

const root = document.getElementById('education-home');

/** The theme may wrap the page in padding; line the page up with the window's top-left corner so it runs edge to edge. */
function align() {
    root.style.marginTop = '0px';
    const top = root.getBoundingClientRect().top + window.scrollY;
    if (top > 0.5) root.style.marginTop = `${-Math.round(top)}px`;
    const left = root.getBoundingClientRect().left;
    if (Math.abs(left) > 1) root.style.marginLeft = `calc(50% - 50vw - ${Math.round(left)}px)`;
}

if (root) {
    root.classList.add('is-js');
    align();
    let timer = 0;
    window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(align, 150); });
    initNav(root);
    initReveal(root);
    initRole(root);
    initStars(root);
    initScene(root);
    initAccordion(root);
    initCloud(root);
    initCylinder(root);
    initSound(root);
}
