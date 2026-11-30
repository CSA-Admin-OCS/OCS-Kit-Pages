// "Make it yours": the accent swatches and the mode switch.
// The swatches are Vanilla's own tangerine, the reader's saved OCS accent (if they saved a theme) and the OCS theme
// presets from window.SitePreferences.PRESETS (assets/js/user-preferences.js). Picking one previews it on this page
// only, by setting --vanilla-accent; saving it for the whole site stays in Preferences (/dashboard).
// The switch picks paper, espresso, or "my theme" (follow the saved OCS theme), and remembers the choice.
import { $, $$, el, setMode, modePick } from './app.js';

const VANILLA = { name: 'Vanilla', accent: '#ff6b3d' };

function savedAccent() {
    try {
        const prefs = JSON.parse(localStorage.getItem('sitePreferences') || 'null');
        return prefs && typeof prefs.accent === 'string' && /^#[0-9a-f]{3,8}$/i.test(prefs.accent) ? prefs.accent : null;
    } catch (_) {
        return null;
    }
}

function swatchList() {
    const list = [VANILLA];
    const mine = savedAccent();
    if (mine) list.push({ name: 'Yours', accent: mine, mine: true });
    const presets = (window.SitePreferences && window.SitePreferences.PRESETS) || {};
    Object.entries(presets).forEach(([name, preset]) => {
        if (preset && preset.accent) list.push({ name, accent: preset.accent });
    });
    const seen = new Set();
    return list.filter((s) => {                         // one swatch per colour
        const key = s.accent.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function initSwatches(box) {
    const holder = $('[data-vanilla-swatches]', box);
    if (!holder) return;
    const list = swatchList();
    // A saved OCS theme (which user-preferences.js applies as html.user-theme-active) starts on the reader's own accent.
    const start = list.find(s => s.mine) || list[0];
    const buttons = list.map((swatch) => {
        const button = el('button', 'ocs__vanilla-swatch');
        button.type = 'button';
        const dot = el('i');
        dot.style.setProperty('--swatch', swatch.accent);
        button.append(dot, el('span', null, swatch.name));
        button.setAttribute('aria-pressed', String(swatch === start));
        button.setAttribute('aria-label', `${swatch.name} accent`);
        button.addEventListener('click', () => {
            buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
            // Back to the starting swatch: drop the preview so the stylesheet's own rule (Vanilla or the saved theme) applies.
            if (swatch === start) document.documentElement.style.removeProperty('--vanilla-accent');
            else document.documentElement.style.setProperty('--vanilla-accent', swatch.accent);
        });
        return button;
    });
    holder.replaceChildren(...buttons);
}

function initSwitch(box) {
    const control = $('[data-vanilla-switch]', box);
    if (!control) return;
    const buttons = $$('button[data-mode]', control);
    const show = (pick) => {
        control.dataset.pick = pick;
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === pick)));
    };
    buttons.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
    document.addEventListener('vanilla:mode', (event) => show(event.detail.pick));
    show(modePick());
}

export function initPalette(root) {
    const box = $('[data-vanilla-palette]', root);
    if (!box) return;
    initSwatches(box);
    initSwitch(box);
}
