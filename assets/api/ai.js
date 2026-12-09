import { pythonURI, fetchOptions } from '../js/api/config.js';

/**
 * Ask the backend's AI proxy a question. Flask offers two providers behind the same sign-in: Gemini (POST /api/gemini)
 * and Groq (POST /api/groq/chat). Gemini is tried first; when the backend says it has no Gemini key the question goes
 * to Groq instead, and the page remembers which one works so later questions go straight there.
 *
 * askAI({ system, history, question }) -> { ok: true, text } or { ok: false, reason, status }
 *   history: [{ role: 'user' | 'assistant', content }] (the last few turns), question: the new message
 *   reason: 'signin' (401 from Flask), 'badkey' (the AI service refused the backend's key), 'forbidden' (403), 'unconfigured' (no key for either provider), 'busy' (429/503), 'failed'
 */
export const GROQ_MODEL = 'openai/gpt-oss-120b';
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
const failure = (status, data) => {
    if (badKey(data)) return { ok: false, reason: 'badkey', status };
    const reason = status === 401 ? 'signin' : status === 403 ? 'forbidden' : (status === 429 || status === 503) ? 'busy' : 'failed';
    return { ok: false, reason, status };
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
    const { status, data } = await post('/api/groq/chat', { messages, model: GROQ_MODEL, max_tokens: 2048 });
    if (status === 200 && data && data.success && data.response) return { ok: true, text: data.response };
    if (notConfigured(data)) return { ok: false, reason: 'unconfigured', status };
    return failure(status, data);
}

export async function askAI({ system, history = [], question }) {
    if (provider !== 'groq') {
        const first = await viaGemini(system, history, question);
        if (first.ok) { provider = 'gemini'; return first; }
        if (first.reason !== 'unconfigured') return first;
    }
    const second = await viaGroq(system, history, question);
    if (second.ok) provider = 'groq';
    return second;
}
