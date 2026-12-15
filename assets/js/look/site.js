// Brings the Business bar to life (_includes/look/business-nav.html): the brand and who is signed in (business/app.js), and
// tells the page how tall the bar is (--site-header-h), which the pages that sit under it read.
const root = document.documentElement;
const bar = () => document.querySelector('[data-look-biz]');

if (bar()) import('../business/app.js').then((app) => app.initChrome()).catch(() => {});

function measure() {
    const el = bar();
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.height) root.style.setProperty('--site-header-h', `${Math.ceil(rect.bottom)}px`);
}
if ('ResizeObserver' in window && bar()) new ResizeObserver(measure).observe(bar());
window.addEventListener('resize', measure);
measure();
