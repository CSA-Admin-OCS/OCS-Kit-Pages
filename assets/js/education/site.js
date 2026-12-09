// Entry point for every page that wears the Education look (_includes/education/site-nav.html): the navigation works as
// on the home page, and the signed-in view (Log in becomes Profile, Take the tour becomes Sign out, Create account becomes
// the person's own toolkit) is applied to the bar and the footer alike, with one lookup of who is signed in.
import { initNav } from './nav.js';
import { initRole } from './role.js';

const nav = document.querySelector('[data-edu-site-nav]');
if (nav) {
    initNav(nav);
    initRole([nav, ...document.querySelectorAll('[data-edu-site-foot]')]);
}
