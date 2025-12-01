import { storage } from '../services/storage.js';
import { showToast } from '../utils.js';

export async function loginView() {
    const container = document.createElement('div');
    container.className = 'container fade-in';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.justifyContent = 'center';
    container.style.minHeight = '100vh';
    container.style.padding = '20px';

    const card = document.createElement('div');
    card.className = 'glass-panel slide-up';
    card.style.padding = '30px';
    card.style.textAlign = 'center';

    card.innerHTML = `
        <div class="paw-loader" style="margin: 0 auto 20px;">
            <i class="ph-fill ph-paw-print" style="font-size: 3rem; color: var(--color-primary);"></i>
        </div>
        <h1 style="margin-bottom: 10px;">Welcome Back</h1>
        <p style="color: var(--color-text-muted); margin-bottom: 30px;">Login to continue to Dog App</p>

        <form id="login-form" style="display: flex; flex-direction: column; gap: 15px;">
            <input type="text" name="username" placeholder="Username" required style="padding: 12px; border-radius: 12px; border: 1px solid var(--color-border); background: var(--glass-bg); color: white; outline: none;">
            <input type="password" name="password" placeholder="Password" required style="padding: 12px; border-radius: 12px; border: 1px solid var(--color-border); background: var(--glass-bg); color: white; outline: none;">
            <button type="submit" class="btn btn-primary" style="padding: 12px; margin-top: 10px;">Login</button>
        </form>

        <p style="margin-top: 20px; font-size: 0.9rem; color: var(--color-text-muted);">
            Don't have an account? <a href="#signup" style="color: var(--color-primary); text-decoration: none;">Sign Up</a>
        </p>
    `;

    const form = card.querySelector('#login-form');
    form.onsubmit = async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button');
        const originalText = btn.innerText;

        // Loading State
        btn.disabled = true;
        btn.innerHTML = '<i class="ph-spinner ph-spin"></i> Logging in...';

        const formData = new FormData(form);

        try {
            // Simulate network delay - no longer needed as we have real API calls
            // await new Promise(r => setTimeout(r, 800));

            await storage.login(formData.get('username'), formData.get('password'));
            showToast('Login successful!');
            window.location.hash = '#home';
        } catch (err) {
            showToast(err.message, 'error');
            btn.disabled = false;
            btn.innerText = originalText;
        }
    };

    container.appendChild(card);
    return container;
}

export async function signupView() {
    const container = document.createElement('div');
    container.className = 'container fade-in';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.justifyContent = 'center';
    container.style.minHeight = '100vh';
    container.style.padding = '20px';

    const card = document.createElement('div');
    card.className = 'glass-panel slide-up';
    card.style.padding = '30px';
    card.style.textAlign = 'center';

    card.innerHTML = `
        <h2 style="margin-bottom: 10px;">Create Account</h2>
        <p style="color: var(--color-text-muted); margin-bottom: 30px;">Join the ultimate dog community</p>

        <form id="signup-form" style="display: flex; flex-direction: column; gap: 15px;">
            <input type="text" name="username" placeholder="Username" required style="padding: 12px; border-radius: 12px; border: 1px solid var(--color-border); background: var(--glass-bg); color: white; outline: none;">
            <input type="password" name="password" placeholder="Password" required style="padding: 12px; border-radius: 12px; border: 1px solid var(--color-border); background: var(--glass-bg); color: white; outline: none;">
            
            <div style="height: 1px; background: var(--color-border); margin: 10px 0;"></div>
            
            <input type="text" name="ownerName" placeholder="Your Name" required style="padding: 12px; border-radius: 12px; border: 1px solid var(--color-border); background: var(--glass-bg); color: white; outline: none;">
            <input type="text" name="dogName" placeholder="Dog's Name" required style="padding: 12px; border-radius: 12px; border: 1px solid var(--color-border); background: var(--glass-bg); color: white; outline: none;">
            <input type="text" name="breed" placeholder="Dog's Breed" required style="padding: 12px; border-radius: 12px; border: 1px solid var(--color-border); background: var(--glass-bg); color: white; outline: none;">
            <input type="text" name="age" placeholder="Dog's Age (e.g. 2 years)" required style="padding: 12px; border-radius: 12px; border: 1px solid var(--color-border); background: var(--glass-bg); color: white; outline: none;">

            <button type="submit" class="btn btn-primary" style="padding: 12px; margin-top: 10px;">Sign Up</button>
        </form>

        <p style="margin-top: 20px; font-size: 0.9rem; color: var(--color-text-muted);">
            Already have an account? <a href="#login" style="color: var(--color-primary); text-decoration: none;">Login</a>
        </p>
    `;

    const form = card.querySelector('#signup-form');
    form.onsubmit = async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button');
        const originalText = btn.innerText;

        // Loading State
        btn.disabled = true;
        btn.innerHTML = '<i class="ph-spinner ph-spin"></i> Creating Account...';

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            // Simulate network delay - no longer needed
            // await new Promise(r => setTimeout(r, 1000));

            await storage.register(data);
            showToast('Account created! Welcome!');
            window.location.hash = '#home';
        } catch (err) {
            showToast(err.message, 'error');
            btn.disabled = false;
            btn.innerText = originalText;
        }
    };

    container.appendChild(card);
    return container;
}
