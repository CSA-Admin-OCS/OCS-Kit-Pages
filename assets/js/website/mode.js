// Paper or espresso for the Website look. The reader's pick (localStorage "ocs-website-mode": light | dark | theme) is read before
// first paint by _includes/look/boot.html; "theme", the default, follows the saved OCS theme (a dark background means espresso).
// setMode() saves a pick and fires website:mode on the document, which boot.html answers by putting the mode on <html>.
const KEY = 'ocs-website-mode';
const root = document.documentElement;

/** What the reader picked: light, dark or theme (follow the saved OCS theme). */
export function modePick() {
    try { return localStorage.getItem(KEY) || 'theme'; } catch (_) { return 'theme'; }
}

/** The saved OCS theme's background, as paper (light) or espresso (dark); paper when nothing is saved. */
function themeMode() {
    try {
        const prefs = JSON.parse(localStorage.getItem('sitePreferences') || 'null');
        let hex = prefs && typeof prefs.bg === 'string' ? prefs.bg.replace('#', '') : '';
        if (hex.length === 3) hex = hex.replace(/(.)/g, '$1$1');
        if (!/^[0-9a-f]{6}$/i.test(hex)) return 'light';
        const n = parseInt(hex, 16);
        return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255 > 0.5 ? 'light' : 'dark';
    } catch (_) {
        return 'light';
    }
}

/** Apply and remember a pick. */
export function setMode(pick) {
    try { localStorage.setItem(KEY, pick); } catch (_) { /* storage blocked: this page only */ }
    const mode = pick === 'theme' ? themeMode() : pick;
    root.setAttribute('data-website-mode', mode);
    document.dispatchEvent(new CustomEvent('website:mode', { detail: { pick, mode } }));
}

export function currentMode() {
    return root.getAttribute('data-website-mode') === 'dark' ? 'dark' : 'light';
}
