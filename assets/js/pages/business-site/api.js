export async function requestSite({ admin = false, body } = {}) {
    if (!window.pythonURI) throw new Error('The Flask backend is not configured.');
    const response = await fetch(window.pythonURI.replace(/\/$/, '') + '/api/business-site' + (admin ? '/admin' : ''), {
        method: body ? 'PUT' : 'GET',
        credentials: admin ? 'include' : 'omit',
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
        ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
        const messages = {
            401: 'Sign in to the Flask backend first.',
            403: 'Only a Flask Admin can edit this site.',
            404: 'The public site feature is not enabled on Flask.',
        };
        throw Object.assign(new Error(messages[response.status] || data?.message || 'The site could not be loaded.'), {
            status: response.status,
        });
    }
    return data;
}
