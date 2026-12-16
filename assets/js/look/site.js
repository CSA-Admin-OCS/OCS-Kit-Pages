// Brings the bar and the footer of the site's look to life (_includes/look/site-nav.html, site-footer.html). All three bars are in
// the page and the stylesheet shows the one for <html data-look>, so each is started here once, whichever look the page starts
// in; look/boot.html moves the look when the kit answers (ocs:look).
//   Education  the menus and drawer (education/nav.js), the signed-in view (role.js), the light/dark switch
//   Business   the brand and who is signed in (business/app.js, loaded only when Business is the look)
//   Vanilla    the paper/espresso button and back to top (vanilla/mode.js)
// It also tells the page how tall the visible bar is (--site-header-h), which the pages that sit under it read.
import { initNav as initEduNav } from '../education/nav.js';
import { initRole } from '../education/role.js';
import { setMode, currentMode } from '../vanilla/mode.js';

const root = document.documentElement;
const look = () => root.getAttribute('data-look') || 'education';

// ---------------------------------------------------------------- Education
const eduNav = document.querySelector('[data-edu-site-nav]');
if (eduNav) {
    initEduNav(eduNav);
    initRole([eduNav, ...document.querySelectorAll('[data-edu-site-foot]')]);
}
function syncMode() {
    const dark = root.getAttribute('data-look-mode') !== 'light';
    document.querySelectorAll('[data-edu-mode]').forEach((button) => {
        button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
        const label = button.querySelector('[data-edu-mode-label]');
        if (label) label.textContent = dark ? 'Light mode' : 'Dark mode';
    });
}
document.querySelectorAll('[data-edu-mode]').forEach((button) => {
    button.addEventListener('click', () => {
        if (window.OCS_LOOK) window.OCS_LOOK.setMode(root.getAttribute('data-look-mode') === 'light' ? 'dark' : 'light');
    });
});

// ---------------------------------------------------------------- Business (loaded on demand)
let businessStarted = false;
function startBusiness() {
    if (businessStarted || look() !== 'business' || !document.querySelector('[data-look-biz]')) return;
    businessStarted = true;
    import('../business/app.js').then((app) => app.initChrome()).catch(() => { businessStarted = false; });
}

// ---------------------------------------------------------------- Vanilla
document.querySelectorAll('[data-vanilla-mode-toggle]').forEach((button) => {
    const label = () => button.setAttribute('aria-label', currentMode() === 'dark' ? 'Switch to paper' : 'Switch to espresso');
    button.addEventListener('click', () => setMode(currentMode() === 'dark' ? 'light' : 'dark'));
    document.addEventListener('vanilla:mode', label);
    label();
});
document.querySelectorAll('[data-vanilla-top]').forEach((button) => {
    button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
});

// ---------------------------------------------------------------- dark surfaces on a light page
// Some pages hold surfaces that are dark whatever the theme (a code panel, a dashboard card, a page built for a dark theme). The
// light looks put dark ink on the page, which would vanish on those, so each such surface is marked data-look-dark and the
// stylesheet keeps light text on it (_sass/open-coding/look/_palette.scss).
const SKIP = 'script, style, svg, template, [data-look-chrome], .edu, .edu--site, #ocs-kit-gate';
function channel(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
/** The luminance of an element's own background when it is (nearly) opaque, else null. */
function surfaceLuminance(el) {
    const m = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);
    return a >= 0.9 ? 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b) : null;
}
// A dark surface is marked, and inside it a light one (a white button on a dark panel) is marked back, so its own text stays dark.
function walkSurfaces(parent, insideDark) {
    for (const el of parent.children) {
        if (el.matches(SKIP)) continue;
        const lum = surfaceLuminance(el);
        if (!insideDark && lum !== null && lum < 0.18) { el.setAttribute('data-look-dark', ''); walkSurfaces(el, true); continue; }
        if (insideDark && lum !== null && lum > 0.5) { el.setAttribute('data-look-light', ''); continue; }
        walkSurfaces(el, insideDark);
    }
}
function markDarkSurfaces() {
    document.querySelectorAll('[data-look-dark], [data-look-light]').forEach((el) => { el.removeAttribute('data-look-dark'); el.removeAttribute('data-look-light'); });
    if (root.getAttribute('data-look-mode') === 'light') walkSurfaces(document.body, false);
}
let markTimer = 0;
function scheduleMark() { clearTimeout(markTimer); markTimer = setTimeout(markDarkSurfaces, 200); }
new MutationObserver(scheduleMark).observe(document.body, { childList: true, subtree: true });
window.addEventListener('load', () => { scheduleMark(); setTimeout(markDarkSurfaces, 1500); });   // pages that paint late (a spinner, a loaded theme)

// ---------------------------------------------------------------- bar height
let watched = null;
const observer = 'ResizeObserver' in window ? new ResizeObserver(() => measure()) : null;
function activeBar() {
    const selector = { education: '[data-edu-site-nav] .edu-nav', business: '[data-look-biz]', vanilla: '[data-look-van]' }[look()];
    return selector ? document.querySelector(selector) : null;
}
function measure() {
    const bar = activeBar();
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    if (!rect.height) return;
    root.style.setProperty('--site-header-h', `${Math.ceil(rect.bottom)}px`);
}
function follow() {
    syncMode();
    scheduleMark();
    startBusiness();
    const bar = activeBar();
    if (observer && bar !== watched) {
        if (watched) observer.unobserve(watched);
        watched = bar;
        if (bar) observer.observe(bar);
    }
    measure();
}
document.addEventListener('ocs:look', follow);
window.addEventListener('resize', measure);
follow();
