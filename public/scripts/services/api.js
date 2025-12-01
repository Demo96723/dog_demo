import { storage } from './storage.js';

const API_BASE_URL = '/api';

async function callApi(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    const token = storage.getToken();
    if (token) {
        options.headers.Authorization = `Bearer ${token}`;
    }

    if (data) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

    if (response.status === 204) { // No Content
        return null;
    }

    const json = await response.json();

    if (!response.ok) {
        throw new Error(json.message || 'Something went wrong');
    }

    return json;
}

export const api = {
    // Auth
    register: (userData) => callApi('/auth/register', 'POST', userData),
    login: (username, password) => callApi('/auth/login', 'POST', { username, password }),

    // Users
    getUsers: () => callApi('/users'),
    getUserById: (id) => callApi(`/users/${id}`),
    updateUser: (id, userData) => callApi(`/users/${id}`, 'PUT', userData),
    followUser: (targetUserId, currentUserId) => callApi(`/users/${targetUserId}/follow`, 'POST', { currentUserId }),

    // Posts
    getPosts: () => callApi('/posts'),
    createPost: (postData) => callApi('/posts', 'POST', postData),
    toggleLike: (postId) => callApi(`/posts/${postId}/like`, 'POST'),
    addComment: (postId, commentData) => callApi(`/posts/${postId}/comment`, 'POST', commentData),

    // Reminders
    getReminders: () => callApi('/reminders'),
    addReminder: (reminder) => callApi('/reminders', 'POST', reminder),
    completeReminder: (id) => callApi(`/reminders/${id}`, 'PUT', { completed: true }),
};
