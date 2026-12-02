// Entry point for the Vanilla Portfolio Home (/ on every kit but Business, and /vanilla/). Each component has its own
// module; all of them start here. Styles: _sass/open-coding/vanilla/. Markup: _includes/vanilla-home.html.
import { initShell } from './app.js';
import { initNav } from './nav.js';
import { initCanvas } from './canvas.js';
import { initTilt } from './tilt.js';
import { initPalette } from './palette.js';

const root = document.querySelector('[data-vanilla-root]');
if (root) {
    initShell(root);
    initNav(root);
    initCanvas(root);
    initTilt(root);
    initPalette(root);
}
