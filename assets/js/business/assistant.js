---
---
// AI assistant page: a plain chat with the backend's AI proxy (POST /api/gemini). The conversation lives
// only on this page; the last few turns are sent with each question so follow-ups make sense.
import { $, el, api, currentUser, loginUrl } from '{{ site.baseurl }}/assets/js/business/app.js';

const log = $('#biz-log');
const form = $('#biz-form');
const input = $('#biz-input');
const note = $('#biz-note');
const history = [];
const PROMPT = 'You are a calm, concise assistant for a team. Answer clearly in a few short paragraphs at most. ' +
    'Use the conversation so far for context, and reply only with your answer to the last message.';

function bubble(who, text) {
    const b = el('div', `ocs__biz-bubble is-${who}`);
    b.append(el('p', null, text));
    log.append(b);
    log.scrollTop = log.scrollHeight;
    return b;
}
function say(message, withLogin) {
    note.hidden = false;
    note.replaceChildren(document.createTextNode(message + (withLogin ? ' ' : '')));
    if (withLogin) { const a = el('a', null, 'Sign in'); a.href = loginUrl; note.append(a); }
}

bubble('bot', 'Hello. What can I help with?');
if (!(await currentUser())) say('Sign in to use the assistant.', true);

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    note.hidden = true;
    input.value = '';
    bubble('me', text);
    const waiting = bubble('bot', 'Thinking…');
    waiting.classList.add('is-waiting');
    const transcript = history.slice(-6).map(m => `${m.who === 'me' ? 'User' : 'Assistant'}: ${m.text}`).join('\n');
    const res = await api('/api/gemini', { method: 'POST', body: JSON.stringify({ prompt: PROMPT, text: transcript ? `${transcript}\nUser: ${text}` : text }) });
    waiting.remove();
    if (res.ok && res.body && res.body.success && res.body.text) {
        history.push({ who: 'me', text }, { who: 'bot', text: res.body.text });
        bubble('bot', res.body.text);
    } else if (res.status === 401) {
        say('Sign in to use the assistant.', true);
    } else if (res.body && /not configured/i.test(res.body.message || '')) {
        say('The assistant is not set up yet. An Admin needs to add an AI key to the backend.');
    } else {
        say('The assistant could not answer just now. Please try again in a moment.');
    }
});
input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); }
});
