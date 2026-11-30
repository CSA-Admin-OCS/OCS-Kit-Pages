// Entry point for the inner pages of the Vanilla site (/vanilla/blog/, /vanilla/profile/): the shared shell and the
// navigation. Each page's own script (blog.js, profile.js) is loaded next to this one by vanilla-page-foot.html.
import { initShell } from './app.js';
import { initNav } from './nav.js';

const root = document.querySelector('[data-vanilla-root]');
if (root) {
    initShell(root);
    initNav(root);
}
