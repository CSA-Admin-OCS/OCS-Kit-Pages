import { pythonURI, fetchOptions } from '../js/api/config.js';

/**
 * Microblog API Module
 * Provides reusable functions for interacting with the Flask microblog API.
 *
 * Every function throws an Error when the request fails. error.status is the HTTP status (401 when nobody is
 * signed in, 403 for somebody else's post) and error.message is the message Flask sent, when it sent one
 * ("Content must be 280 characters or less", "Permission denied", ...).
 */

async function request(path, options) {
    const response = await fetch(pythonURI + path, { ...fetchOptions, ...options });
    let body = null;
    try {
        body = await response.json();
    } catch (error) {
        // the response has no JSON body; the status below says what happened
    }
    if (!response.ok) {
        const failure = new Error((body && body.message) || `HTTP error! status: ${response.status}`);
        failure.status = response.status;
        throw failure;
    }
    return body;
}

/**
 * Fetch microblog posts, optionally only those written on one page
 * @param {string} [pagePath] - The page the posts were written on (their topic path)
 * @returns {Promise<Object>} - { microblogs: [...], count }
 */
export async function fetchPosts(pagePath) {
    const query = pagePath ? `?pagePath=${encodeURIComponent(pagePath)}` : '';
    return request(`/api/microblog${query}`);
}

/**
 * Create a new microblog post
 * @param {Object} postData - { content, topicPath }
 * @returns {Promise<Object>} - The created post
 */
export async function createPost(postData) {
    return request('/api/microblog', { method: 'POST', body: JSON.stringify(postData) });
}

/**
 * Update an existing microblog post (its writer or an admin)
 * @param {Object} postData - { id, content }
 * @returns {Promise<Object>} - The updated post
 */
export async function updatePost(postData) {
    return request('/api/microblog', { method: 'PUT', body: JSON.stringify(postData) });
}

/**
 * Create a reply to a microblog post
 * @param {Object} replyData - { postId, content }
 * @returns {Promise<Object>} - { message, reply, microblog }
 */
export async function createReply(replyData) {
    return request('/api/microblog/reply', { method: 'POST', body: JSON.stringify(replyData) });
}

/**
 * Fetch replies for a specific post
 * @param {number|string} postId - Post ID to fetch replies for
 * @returns {Promise<Object>} - { replies: [...], count }
 */
export async function fetchReplies(postId) {
    return request(`/api/microblog/reply?postId=${encodeURIComponent(postId)}`);
}

/**
 * The signed-in user (uid, name, is_admin, ...) from Flask's /api/id, or null when nobody is signed in
 * @returns {Promise<Object|null>}
 */
export async function fetchCurrentUser() {
    try {
        return await request('/api/id');
    } catch (error) {
        if (error.status === 401) return null;
        throw error;
    }
}
