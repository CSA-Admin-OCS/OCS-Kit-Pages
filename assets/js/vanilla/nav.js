// Navigation: the bar's shadow deepens once you scroll, a blob slides under the link you point at (or focus), the
// menu button opens the sheet on tablets and phones, and the round button flips between paper and espresso.
import { $, $$, setMode, currentMode } from './app.js';

function initBlob(nav) {
    const links = $('[data-vanilla-links]', nav);
    const blob = $('[data-vanilla-blob]', nav);
    if (!links || !blob) return;
    const moveTo = (a) => {
        blob.style.setProperty('--vanilla-blob-x', `${a.offsetLeft}px`);
        blob.style.setProperty('--vanilla-blob-w', `${a.offsetWidth}px`);
        blob.classList.add('is-on');
    };
    $$('a', links).forEach((a) => {
        a.addEventListener('pointerenter', () => moveTo(a));
        a.addEventListener('focus', () => moveTo(a));
    });
    links.addEventListener('pointerleave', () => blob.classList.remove('is-on'));
    links.addEventListener('focusout', (event) => { if (!links.contains(event.relatedTarget)) blob.classList.remove('is-on'); });
}

function initSheet(nav) {
    const burger = $('[data-vanilla-burger]', nav);
    const sheet = $('[data-vanilla-sheet]', nav);
    if (!burger || !sheet) return;
    const setOpen = (open) => {
        sheet.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', String(open));
    };
    burger.addEventListener('click', () => setOpen(!sheet.classList.contains('is-open')));
    sheet.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && sheet.classList.contains('is-open')) { setOpen(false); burger.focus(); }
    });
    document.addEventListener('click', (event) => { if (!nav.contains(event.target)) setOpen(false); });
    window.matchMedia('(min-width: 1025px)').addEventListener('change', (event) => { if (event.matches) setOpen(false); });
}

function initModeToggle(nav) {
    const toggle = $('[data-vanilla-mode-toggle]', nav);
    if (!toggle) return;
    const label = () => toggle.setAttribute('aria-label', currentMode() === 'dark' ? 'Switch to paper' : 'Switch to espresso');
    toggle.addEventListener('click', () => setMode(currentMode() === 'dark' ? 'light' : 'dark'));
    document.addEventListener('vanilla:mode', label);
    label();
}

export function initNav(root) {
    const nav = $('[data-vanilla-nav]', root);
    if (!nav) return;
    const stick = () => nav.classList.toggle('is-stuck', window.scrollY > 16);
    window.addEventListener('scroll', stick, { passive: true });
    stick();
    initBlob(nav);
    initSheet(nav);
    initModeToggle(nav);
}
