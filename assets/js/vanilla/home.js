// Entry point for the Vanilla Portfolio Home (/ on every kit but Business, and /vanilla/). Each component has its own
// module; all of them start here. Styles: _sass/open-coding/vanilla/. Markup: _includes/vanilla-home.html.
import { $, firstName, initShell } from './app.js';
import { initNav } from './nav.js';
import { initCanvas } from './canvas.js';
import { initTilt } from './tilt.js';
import { initPalette } from './palette.js';

/** Signed in: greet them under the hero. */
function greet(root) {
    root.addEventListener('vanilla:user', (event) => {
        const hello = $('[data-vanilla-hello]', root);
        if (hello) { hello.textContent = `Welcome back, ${firstName(event.detail)}.`; hello.hidden = false; }
    });
}

const root = document.querySelector('[data-vanilla-root]');
if (root) {
    greet(root);
    initShell(root);
    initNav(root);
    initCanvas(root);
    initTilt(root);
    initPalette(root);
}
