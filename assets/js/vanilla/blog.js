// The Vanilla blog (/vanilla/blog/): filter the post cards as you type, or by Notebooks or a category. Opening the
// page with ?type=notebook starts on Notebooks. Cards the kit runtime has hidden (a feature that is off) never count.
import { $, $$, calm } from './app.js';

const list = $('[data-vanilla-blog-list]');
const search = $('[data-vanilla-blog-search]');
const count = $('[data-vanilla-blog-count]');
const empty = $('[data-vanilla-blog-empty]');
const filters = $$('[data-vanilla-blog-filters] button');

let filter = 'all';

function matches(card, words) {
    if (card.hasAttribute('data-kit-off')) return false;
    if (filter.startsWith('type:') && card.dataset.kind !== filter.slice(5)) return false;
    if (filter.startsWith('cat:') && !(card.dataset.cats || '').split('|').includes(filter.slice(4))) return false;
    const text = card.dataset.text || '';
    return words.every(w => text.includes(w));
}

function apply() {
    if (!list) return;
    const words = (search.value || '').toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    $$('.ocs__vanilla-postcard', list).forEach((card) => {
        const on = matches(card, words);
        const was = !card.hidden;
        card.hidden = !on;
        card.classList.toggle('is-shown', on && !was && !calm);   // cards coming back pop in
        if (on) shown += 1;
    });
    count.textContent = `${shown} ${shown === 1 ? 'post' : 'posts'}`;
    empty.hidden = shown > 0;
    if (!shown) {                                      // there are posts, just none that match
        $('h2', empty).textContent = 'No posts match.';
        $('p', empty).textContent = 'Try another word, or another filter.';
    }
}

function choose(value) {
    filter = value;
    filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === value)));
    apply();
}

filters.forEach(b => b.addEventListener('click', () => choose(b.dataset.filter)));
if (search) search.addEventListener('input', apply);
const type = new URLSearchParams(location.search).get('type');
if (type === 'notebook') choose('type:notebook'); else apply();
document.addEventListener('ocs:kit', () => setTimeout(apply, 0));   // the runtime may hide cards after load
