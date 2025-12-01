export function createNavbar() {
    const nav = document.createElement('nav');
    nav.className = 'glass-panel';
    nav.style.position = 'fixed';
    nav.style.bottom = '20px';
    nav.style.left = '50%';
    nav.style.transform = 'translateX(-50%)';
    nav.style.width = '90%';
    nav.style.maxWidth = '500px';
    nav.style.display = 'flex';
    nav.style.justifyContent = 'space-around';
    nav.style.padding = '12px';
    nav.style.zIndex = '1000';

    const links = [
        { href: '#home', icon: 'ph-house', label: 'Home' },
        { href: '#care', icon: 'ph-heart', label: 'Care' },
        { href: '#discover', icon: 'ph-compass', label: 'Discover' },
        { href: '#events', icon: 'ph-calendar', label: 'Events' },
        { href: '#profile', icon: 'ph-dog', label: 'Profile' }
    ];

    links.forEach(link => {
        const a = document.createElement('a');
        a.href = link.href;
        a.className = 'nav-item btn-icon';
        a.innerHTML = `<i class="${link.icon}"></i>`;
        a.setAttribute('aria-label', link.label);

        // Force update on click to handle flaky hashchange events
        a.addEventListener('click', () => {
            setTimeout(() => {
                window.dispatchEvent(new Event('hashchange'));
            }, 50);
        });

        nav.appendChild(a);
    });

    return nav;
}
