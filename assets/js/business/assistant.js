---
---
// AI assistant page: a plain chat with the backend's AI proxy (Gemini, or Groq when Gemini has no key; see assets/api/ai.js). The conversation lives
// only on this page; the last few turns are sent with each question so follow-ups make sense.
import { $, el, currentUser, loginUrl } from '{{ site.baseurl }}/assets/js/business/app.js';
import { askAI, CHAT_STYLE } from '{{ site.baseurl }}/assets/api/ai.js';

const log = $('#biz-log');
const form = $('#biz-form');
const input = $('#biz-input');
const note = $('#biz-note');
const history = [];
const PROMPT = 'You are a calm, helpful assistant for a team. ' + CHAT_STYLE;

// Each message is an ocs__callout headed by who said it.
function bubble(who, text) {
    const b = el('div', 'ocs__callout');
    b.append(el('strong', null, who === 'me' ? 'You' : 'Assistant'), el('p', null, text));
    log.append(b);
    b.scrollIntoView({ block: 'nearest' });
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
    const result = await askAI({ system: PROMPT, history: history.slice(-6).map(m => ({ role: m.who === 'me' ? 'user' : 'assistant', content: m.text })), question: text });
    waiting.remove();
    if (result.ok) {
        history.push({ who: 'me', text }, { who: 'bot', text: result.text });
        bubble('bot', result.text);
    } else if (result.reason === 'signin') {
        say('Sign in to use the assistant.', true);
    } else if (result.reason === 'unconfigured') {
        say('The assistant is not set up yet. An Admin needs to add an AI key to the backend.');
    } else if (result.reason === 'badkey') {
        say('The AI service refused the backend\'s key. An Admin needs to check the AI key.' + (result.detail ? ` (${result.detail})` : ''));
    } else if (result.reason === 'network') {
        say('The AI service is blocking the network the backend is on. Turn off any VPN or switch networks (a phone hotspot works), then try again.' + (result.detail ? ` (${result.detail})` : ''));
    } else if (result.reason === 'forbidden') {
        say('Your account cannot use the assistant.');
    } else {
        const info = [result.status ? `Error ${result.status}` : '', result.detail].filter(Boolean).join(': ');
        say('The assistant could not answer just now. Please try again in a moment.' + (info ? ` (${info})` : ''));
    }
});
input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); }
});
