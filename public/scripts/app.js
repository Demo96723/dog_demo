import Router from './router.js';
import { createNavbar } from './components/navbar.js';
import { homeView } from './views/home.js';
import { careView } from './views/care.js';
import { discoverView } from './views/discover.js';
import { eventsView } from './views/events.js';
import { profileView } from './views/profile.js';
import { loginView, signupView } from './views/auth.js';

const routes = {
    'home': homeView,
    'care': careView,
    'discover': discoverView,
    'events': eventsView,
    'profile': profileView,
    'login': loginView,
    'signup': signupView
};

document.addEventListener('DOMContentLoaded', async () => { // Make this async
    // Simulate loading time for that "App" feel
    setTimeout(async () => { // Make this async
        const loading = document.querySelector('.loading-screen');
        if (loading) {
            loading.style.opacity = '0';
            setTimeout(() => loading.remove(), 500);
        }

        // Initialize Router
        const router = new Router(routes);

        // Add Navbar (initially hidden if on login/signup, handled by router)
        document.body.appendChild(createNavbar());
    }, 1500);
});
