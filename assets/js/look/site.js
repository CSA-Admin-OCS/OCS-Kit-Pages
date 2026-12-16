// Brings the bar of the look to life (_includes/look/site-nav.html, site-footer.html):
//   Business  the brand and who is signed in (business/app.js)
//   Vanilla   the paper/espresso button and back to top (vanilla/mode.js)
// and tells the page how tall the bar is (--site-header-h), which the pages that sit under it read.
import { setMode, currentMode } from '../vanilla/mode.js';

const root = document.documentElement;
const bar = () => document.querySelector('[data-look-biz], [data-look-van]');

if (document.querySelector('[data-look-biz]')) import('../business/app.js').then((app) => app.initChrome()).catch(() => {});

document.querySelectorAll('[data-vanilla-mode-toggle]').forEach((button) => {
    const label = () => button.setAttribute('aria-label', currentMode() === 'dark' ? 'Switch to paper' : 'Switch to espresso');
    button.addEventListener('click', () => setMode(currentMode() === 'dark' ? 'light' : 'dark'));
    document.addEventListener('vanilla:mode', label);
    label();
});
document.querySelectorAll('[data-vanilla-top]').forEach((button) => {
    button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
});

function measure() {
    const el = bar();
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.height) root.style.setProperty('--site-header-h', `${Math.ceil(rect.bottom)}px`);
}
if ('ResizeObserver' in window && bar()) new ResizeObserver(measure).observe(bar());
window.addEventListener('resize', measure);
measure();
