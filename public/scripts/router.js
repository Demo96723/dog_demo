import { storage } from './services/storage.js';

export default class Router {
    constructor(routes) {
        this.routes = routes;
        this.root = document.getElementById('app');

        // Bind methods
        this.loadRoute = this.loadRoute.bind(this);

        // Listen for hash changes
        window.addEventListener('hashchange', this.loadRoute);
        window.addEventListener('load', this.loadRoute);

        // Initial load
        this.loadRoute();
    }

    async loadRoute() {
        try {
            // Get hash, default to home. Remove # if present.
            // Support query params: #profile?id=123
            let fullHash = window.location.hash.slice(1) || 'home';
            let [hash, query] = fullHash.split('?');

            // Auth Guard
            const publicRoutes = ['login', 'signup'];
            if (!publicRoutes.includes(hash) && !storage.isLoggedIn()) {
                window.location.hash = '#login';
                return;
            }

            // If logged in and trying to go to login/signup, redirect to home
            if (publicRoutes.includes(hash) && storage.isLoggedIn()) {
                window.location.hash = '#home';
                return;
            }

            console.log('Router: Navigating to', hash);

            const route = this.routes[hash] || this.routes['home'];

            if (!route) {
                throw new Error(`Route not found: ${hash}`);
            }

            // Clear current content
            this.root.innerHTML = '';

            // Render view
            const view = await route();
            this.root.appendChild(view);

            // Update Navbar State
            this.updateNavbar(hash);

            // Scroll to top
            window.scrollTo(0, 0);

        } catch (error) {
            console.error('Router Error:', error);
            this.root.innerHTML = `
                <div style="padding: 20px; text-align: center; color: var(--color-text);">
                    <h3 style="color: var(--color-primary);">Error Loading Page</h3>
                    <p>${error.message}</p>
                    <button class="btn btn-primary" onclick="window.location.hash='#home'" style="margin-top: 20px;">Go Home</button>
                    <pre style="text-align: left; background: rgba(0,0,0,0.2); padding: 10px; margin-top: 20px; overflow: auto; font-size: 0.8rem;">${error.stack}</pre>
                </div>
            `;
        }
    }

    updateNavbar(hash) {
        const nav = document.querySelector('nav');
        if (!nav) return;

        // Hide navbar on auth pages
        if (['login', 'signup'].includes(hash)) {
            nav.style.display = 'none';
            return;
        } else {
            nav.style.display = 'flex';
        }

        const links = nav.querySelectorAll('a');
        links.forEach(link => {
            const href = link.getAttribute('href');
            const targetHash = href.startsWith('#') ? href.substring(1) : href;

            if (targetHash === hash) {
                link.classList.add('active');
                link.style.color = 'var(--color-primary)';
            } else {
                link.classList.remove('active');
                link.style.color = 'var(--color-text-muted)';
            }
        });
    }
}
