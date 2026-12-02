// Entry point for the inner pages of the Education site (opened with _includes/education/page-head.html): the same
// navigation as the home page, and the signed-in greeting (Log in becomes Profile, Take the tour becomes Sign out).
import { initNav } from './nav.js';
import { initRole } from './role.js';

const root = document.getElementById('education-page');
if (root) {
    initNav(root);
    initRole(root);
}
