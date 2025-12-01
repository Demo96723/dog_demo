import { api } from './api.js';

const STORAGE_KEYS = {
    SESSION: 'dogapp_session',
    TOKEN: 'dogapp_token'
};

class StorageService {
    constructor() {
        this._cache = {
            session: null,
            token: null
        };
        this._cache.session = JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION) || 'null');
        this._cache.token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    }

    // --- Auth ---
    async register(data) {
        const { token, user } = await api.register(data);
        this.setSession(token, user);
        return user;
    }

    async login(username, password) {
        const { token, user } = await api.login(username, password);
        this.setSession(token, user);
        return user;
    }

    logout() {
        this._cache.session = null;
        this._cache.token = null;
        localStorage.removeItem(STORAGE_KEYS.SESSION);
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
    }

    setSession(token, user) {
        // Don't store password in session
        const { password, ...safeUser } = user;
        this._cache.session = safeUser;
        this._cache.token = token;
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(safeUser));
        localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    }

    getToken() {
        return this._cache.token;
    }

    async updateUser(updatedData) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) throw new Error('Not logged in');

        const updatedUser = await api.updateUser(currentUser.id, updatedData);
        // The API returns the updated user, we just need to update the session with it
        const token = this.getToken();
        this.setSession(token, updatedUser); // Update session with new data
        return updatedUser;
    }

    getCurrentUser() {
        // This only returns the session user, not necessarily the most fresh data from DB
        return this._cache.session;
    }

    isLoggedIn() {
        return !!this.getToken();
    }

    async getUserById(id) {
        return api.getUserById(id);
    }

    async getUsers() {
        return api.getUsers();
    }

    // --- Social ---
    async followUser(targetUserId) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) throw new Error('Not logged in');
        if (currentUser.id === targetUserId) return;

        const updatedUser = await api.followUser(targetUserId, currentUser.id);
        this.setSession(this.getToken(), updatedUser); // Update current user's session data with new following list
        return true;
    }

    async unfollowUser(targetUserId) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) throw new Error('Not logged in');

        // The backend handles the unfollow logic for both users, so we just call the follow endpoint again
        // It's a toggle on the backend.
        const updatedUser = await api.followUser(targetUserId, currentUser.id);
        this.setSession(this.getToken(), updatedUser); // Update current user's session data with new following list
        return true;
    }

    // --- Posts ---
    async getPosts() {
        return api.getPosts();
    }

    // This method will fetch all posts and augment them with author info
    async getFeed() {
        const posts = await this.getPosts();
        const currentUser = this.getCurrentUser();
        if (!currentUser) return [];

        const users = await this.getUsers();
        const userMap = new Map(users.map(u => [u.id, u]));

        return posts
            .filter(p => p.userId === currentUser.id || currentUser.following.includes(p.userId))
            .map(p => {
                const author = userMap.get(p.userId);
                return {
                    ...p,
                    author: author ? { name: author.dog.name, image: author.dog.image, id: author.id } : p.author
                };
            });
    }


    async addPost(post) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) throw new Error('Not logged in');

        const postData = {
            caption: post.caption,
            image: post.image,
            // other post properties will be set by backend
        };
        return api.createPost(postData);
    }

    async toggleLike(postId) {
        const updatedPost = await api.toggleLike(postId);
        return updatedPost;
    }

    // --- Comments ---
    async getComments(postId) {
        // This will need an endpoint on backend to fetch comments for a specific post
        // For now, we will rely on the post object returning commentsList
        const posts = await api.getPosts();
        const post = posts.find(p => p.id === postId);
        return post ? (post.commentsList || []) : [];
    }

    async addComment(postId, text) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) throw new Error('Must be logged in');

        const commentData = {
            text: text,
        };
        const newComment = await api.addComment(postId, commentData);
        return newComment;
    }

    // --- Reminders ---
    async getReminders() {
        return api.getReminders();
    }

    async addReminder(reminder) {
        return api.addReminder(reminder);
    }

    async completeReminder(id) {
        return api.completeReminder(id);
    }
}

export const storage = new StorageService();
