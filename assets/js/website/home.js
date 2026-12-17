// The Website Portfolio Home (/ on every kit but Business, and /website/): the Paper / Espresso / My theme buttons in
// "Your theme, your colours". Everything else on the page is plain OCS markup. Markup: _includes/website-home.html.
import { setMode, modePick } from './mode.js';

const buttons = Array.from(document.querySelectorAll('[data-website-modes] button[data-mode]'));
const show = (pick) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === pick)));
buttons.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
document.addEventListener('website:mode', (event) => show(event.detail.pick));
show(modePick());
