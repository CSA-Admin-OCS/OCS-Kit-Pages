---
---
// Chat and posts page: a shared feed of short posts (the backend's microblog, GET/POST/DELETE /api/microblog),
// kept on one topic for this page. Posts are plain text of up to 280 characters.
import { $, el, api, currentUser, loginUrl } from '{{ site.baseurl }}/assets/js/business/app.js';

const PATH = '/business/posts/';
const compose = $('#biz-compose');
const form = $('#biz-post-form');
const input = $('#biz-post-input');
const count = $('#biz-count');
const note = $('#biz-note');
const feed = $('#biz-feed');
const user = await currentUser();
const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

function when(iso) {
    const seconds = Math.round((new Date(iso + (/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? '' : 'Z')).getTime() - Date.now()) / 1000);
    if (Number.isNaN(seconds)) return '';
    const steps = [['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [unit, size] of steps) if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
    return 'just now';
}
function say(message, withLogin) {
    note.hidden = !message;
    note.replaceChildren(document.createTextNode(message || ''));
    if (message && withLogin) { note.append(' '); const a = el('a', null, 'Sign in'); a.href = loginUrl; note.append(a); }
}
// Each post is an ocs__card: who and when, the text, and Delete for the author and Admins.
function card(post) {
    const c = el('article', 'ocs__card');
    const top = el('p', 'ocs__text');
    top.append(el('strong', null, post.userName || post.userUid), ` · ${when(post.timestamp)}`);
    c.append(top, el('p', null, post.content));
    if (user && (post.userUid === user.uid || user.is_admin)) {
        const actions = el('div', 'ocs__links');
        const del = el('button', 'ocs__btn small alert-red', 'Delete');
        del.type = 'button';
        del.addEventListener('click', async () => {
            const res = await api('/api/microblog', { method: 'DELETE', body: JSON.stringify({ id: post.id }) });
            if (res.ok) c.remove(); else say('That post could not be deleted.');
        });
        actions.append(del);
        c.append(actions);
    }
    return c;
}
function empty() {
    if (!feed.children.length) feed.append(el('p', 'ocs__callout', 'No posts yet. Be the first to share something.'));
}

async function load() {
    const res = await api(`/api/microblog?pagePath=${encodeURIComponent(PATH)}`);
    feed.replaceChildren();
    if (res.status === 401) { say('Sign in to read and share posts.', true); return; }
    if (!res.ok || !res.body) { say('Posts could not be loaded just now.'); return; }
    const posts = (res.body.microblogs || []).slice().sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
    posts.forEach(p => feed.append(card(p)));
    empty();
}

if (user) {
    compose.hidden = false;
    input.addEventListener('input', () => { count.textContent = String(280 - input.value.length); });
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const content = input.value.trim();
        if (!content) return;
        say('');
        const res = await api('/api/microblog', { method: 'POST', body: JSON.stringify({ content, topicPath: PATH }) });
        if (res.ok && res.body) {
            input.value = '';
            count.textContent = '280';
            if (feed.firstElementChild && feed.firstElementChild.matches('p.ocs__callout')) feed.firstElementChild.remove();
            feed.prepend(card(res.body));
        } else {
            say('Your post could not be sent. Please try again.');
        }
    });
}
await load();
