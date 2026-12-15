import { pythonURI, fetchOptions } from '../js/api/config.js';

/**
 * Ask the backend's AI proxy a question. Flask offers two providers behind the same sign-in: Gemini (POST /api/gemini)
 * and Groq (POST /api/groq/chat). Gemini is tried first; when Gemini fails for any reason but sign-in (no key, a refused
 * key, busy) the question goes to Groq instead, and the page remembers which one works so later questions go straight there.
 *
 * askAI({ system, history, question }) -> { ok: true, text } or { ok: false, reason, status, detail }
 *   history: [{ role: 'user' | 'assistant', content }] (the last few turns), question: the new message
 *   reason: 'signin' (401 from Flask), 'badkey' (the AI service refused the backend's key), 'network' (the AI service refused
 *           the network the backend is on: a VPN, a filter or a region), 'forbidden' (403), 'unconfigured' (no key for either provider), 'busy' (429/503), 'failed'
 *   detail: a short, key-free copy of what the backend said, so a failure can be explained instead of guessed at
 */
export const GROQ_MODEL = 'openai/gpt-oss-120b';

/**
 * How every chatbot should talk. Added to each page's own role line so the helper and the Business assistant sound alike.
 * Short and human by default; code is the one thing allowed to look like markdown.
 */
export const CHAT_STYLE =
    'Talk like a real person in a quick text conversation. Keep replies short: one to three sentences unless the user asks for more detail, and a greeting gets a one-line reply. ' +
    'Plain text only: no bold, headings, bullet lists or emojis; the one exception is code, which goes in a fenced code block. ' +
    'Answer the question first, with a tiny example if it helps. Do not lecture, recap, or repeat the question back. ' +
    'Ask at most one short follow-up question, and only when you really need it; never end with offers like "let me know if you need anything else". ' +
    'Use the conversation so far for context and reply only with your answer to the last message.';
let provider = null; // 'gemini' | 'groq' once one has answered or the other has said it is not configured

async function post(path, body) {
    let res;
    try {
        res = await fetch(pythonURI + path, { ...fetchOptions, method: 'POST', body: JSON.stringify(body) });
    } catch (error) {
        return { status: 0, data: null };
    }
    let data = null;
    try { data = await res.json(); } catch (error) { /* no JSON body */ }
    return { status: res.status, data };
}

const notConfigured = (data) => /not configured/i.test((data && (data.message || data.error)) || '');
// Flask passes the AI service's own refusal through ('Groq API error: 401'); that is a bad key, not a signed-out person
const badKey = (data) => /(Groq|Gemini) API error: 40[13]/i.test((data && (data.error || data.message)) || '');
const detail = (status, data) => {
    if (status === 0) return 'could not reach the backend';
    let raw = data && (data.error || data.message);
    raw = typeof raw === 'string' ? raw : '';
    // Flask also passes the AI service's own answer ({ details: '{"error":{"message":"Invalid API Key"}}' }): its reason is added
    let why = '';
    try { const d = JSON.parse(data.details); why = (d && d.error && (d.error.message || d.error)) || ''; } catch (_) { /* not JSON */ }
    if (typeof why === 'string' && why && !raw.includes(why)) raw = raw ? `${raw}: ${why}` : why;
    return raw.replace(/\s+/g, ' ').replace(/[A-Za-z0-9_-]{24,}/g, '...').trim().slice(0, 200);
};
// A 403 from the AI service can also be the service refusing the network (a VPN, a filter, a region): Groq answers
// "Access denied. Please check your network settings." That is not a key problem, so it gets its own reason.
const networkRefused = (text) => /network|access denied|region|country|location/i.test(text);
const failure = (status, data) => {
    if (badKey(data)) {
        const why = detail(status, data);
        return { ok: false, reason: networkRefused(why) ? 'network' : 'badkey', status, detail: why };
    }
    const reason = status === 401 ? 'signin' : status === 403 ? 'forbidden' : (status === 429 || status === 503) ? 'busy' : 'failed';
    return { ok: false, reason, status, detail: detail(status, data) };
};

async function viaGemini(system, history, question) {
    const transcript = history.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n');
    const { status, data } = await post('/api/gemini', { prompt: system, text: transcript ? `${transcript}\nUser: ${question}` : question });
    if (status === 200 && data && data.success && data.text) return { ok: true, text: data.text };
    if (notConfigured(data)) return { ok: false, reason: 'unconfigured', status };
    return failure(status, data);
}

async function viaGroq(system, history, question) {
    const messages = [{ role: 'system', content: system }, ...history, { role: 'user', content: question }];
    const { status, data } = await post('/api/groq/chat', { messages, model: GROQ_MODEL, temperature: 0.5, max_tokens: 2048 });
    if (status === 200 && data && data.success && data.response) return { ok: true, text: data.response };
    if (notConfigured(data)) return { ok: false, reason: 'unconfigured', status };
    return failure(status, data);
}

export async function askAI({ system, history = [], question }) {
    let first = null;
    if (provider !== 'groq') {
        first = await viaGemini(system, history, question);
        if (first.ok) { provider = 'gemini'; return first; }
        // Signed out or not allowed is the same answer from either provider. Anything else (no Gemini key, a Gemini key the
        // service refuses, Gemini busy) is Gemini's own problem, so the question goes to Groq before giving up.
        if (first.reason === 'signin' || first.reason === 'forbidden') return first;
    }
    const second = await viaGroq(system, history, question);
    if (second.ok) { provider = 'groq'; return second; }
    // Groq has no key at all: Gemini's failure is the one worth explaining
    if (second.reason === 'unconfigured' && first && first.reason !== 'unconfigured') return first;
    return second;
}
