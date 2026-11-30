// Navigation: the bar turns solid once you scroll, the desktop mega-menus open on hover or click, and on phones the
// hamburger opens a full-screen panel.
import { motion, scrollTo } from './motion.js';

export function initNav(root) {
    const nav = root.querySelector('[data-edu-nav]');
    if (!nav) return;

    const stick = () => nav.classList.toggle('is-stuck', window.scrollY > 24);
    window.addEventListener('scroll', stick, { passive: true });
    stick();

    // mega-menus
    const items = Array.from(nav.querySelectorAll('[data-menu]'));
    const canHover = window.matchMedia('(hover: hover)').matches;
    let closeTimer = 0;
    const setOpen = (item, open) => {
        item.classList.toggle('is-open', open);
        const button = item.querySelector('button');
        if (button) button.setAttribute('aria-expanded', String(open));
    };
    const closeAll = (except) => items.forEach(i => { if (i !== except) setOpen(i, false); });
    items.forEach((item) => {
        const button = item.querySelector('button');
        button.addEventListener('click', () => { const open = !item.classList.contains('is-open'); closeAll(item); setOpen(item, open); });
        if (canHover) {
            item.addEventListener('mouseenter', () => { clearTimeout(closeTimer); closeAll(item); setOpen(item, true); });
            item.addEventListener('mouseleave', () => { closeTimer = setTimeout(() => setOpen(item, false), 140); });
        }
        item.addEventListener('focusout', (event) => { if (!item.contains(event.relatedTarget)) setOpen(item, false); });
    });
    document.addEventListener('click', (event) => { if (!nav.contains(event.target)) closeAll(); });

    // the full-screen panel on phones and tablets
    const burger = nav.querySelector('[data-edu-burger]');
    const drawer = nav.querySelector('[data-edu-drawer]');
    const close = nav.querySelector('[data-edu-close]');
    const setDrawer = (open) => {
        drawer.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', String(open));
        document.documentElement.style.overflow = open ? 'hidden' : '';
        if (motion.lenis) { if (open) motion.lenis.stop(); else motion.lenis.start(); }     // the page behind the menu must not scroll
        if (open) close.focus(); else burger.focus({ preventScroll: true });
    };
    burger.addEventListener('click', () => setDrawer(true));
    close.addEventListener('click', () => setDrawer(false));
    drawer.querySelectorAll('[data-drawer-group] > button').forEach((button) => {
        button.addEventListener('click', () => {
            const group = button.parentElement;
            const open = !group.classList.contains('is-open');
            group.classList.toggle('is-open', open);
            button.setAttribute('aria-expanded', String(open));
        });
    });
    drawer.addEventListener('click', (event) => { if (event.target.closest('a')) setDrawer(false); });
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        closeAll();
        if (drawer.classList.contains('is-open')) setDrawer(false);
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', () => { if (drawer.classList.contains('is-open')) setDrawer(false); });

    // "Take the tour" scrolls to the pinned scene
    root.querySelectorAll('a[href="#tour"]').forEach((link) => {
        link.addEventListener('click', (event) => {
            const target = document.getElementById('tour');
            if (!target) return;
            event.preventDefault();
            scrollTo(target, { duration: 1.6 });
        });
    });
}
