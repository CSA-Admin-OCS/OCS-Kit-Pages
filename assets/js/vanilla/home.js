// The Vanilla Portfolio Home (/ on every kit but Business, and /vanilla/): the Paper / Espresso / My theme buttons in
// "Your theme, your colours". Everything else on the page is plain OCS markup. Markup: _includes/vanilla-home.html.
import { setMode, modePick } from './mode.js';

const buttons = Array.from(document.querySelectorAll('[data-vanilla-modes] button[data-mode]'));
const show = (pick) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === pick)));
buttons.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
document.addEventListener('vanilla:mode', (event) => show(event.detail.pick));
show(modePick());
