// Entry point for the Vanilla home page (/ on every kit but Business, and /vanilla/). Each component has its own
// module; all of them start here. Styles: _sass/open-coding/vanilla/. Markup: _includes/vanilla-home.html.
import { $, BASE, firstName, initShell } from './app.js';
import { initNav } from './nav.js';
import { initCanvas } from './canvas.js';
import { initTilt } from './tilt.js';
import { initPipeline } from './pipeline.js';
import { initPalette } from './palette.js';

/** Signed in: greet them, and point the hero's buttons at their profile and the blog. */
function greet(root) {
    root.addEventListener('vanilla:user', (event) => {
        const user = event.detail;
        const hello = $('[data-vanilla-hello]', root);
        if (hello) { hello.textContent = `Welcome back, ${firstName(user)}.`; hello.hidden = false; }
        const cta = $('[data-vanilla-cta]', root);
        if (cta) {
            cta.firstChild.textContent = 'Open your profile ';
            cta.href = `${BASE}/vanilla/profile/`;
        }
    });
}

const root = document.querySelector('[data-vanilla-root]');
if (root) {
    greet(root);
    initShell(root);
    initNav(root);
    initCanvas(root);
    initTilt(root);
    initPipeline(root);
    initPalette(root);
}
