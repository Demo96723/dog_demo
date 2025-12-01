import { storage } from '../services/storage.js';
import { showToast } from '../utils.js';

export async function discoverView() {
    const container = document.createElement('div');
    container.className = 'container fade-in';
    container.style.paddingTop = '20px';

    // Search Bar
    const search = document.createElement('div');
    search.className = 'glass-panel';
    search.style.padding = '10px 15px';
    search.style.display = 'flex';
    search.style.alignItems = 'center';
    search.style.gap = '10px';
    search.style.marginBottom = '20px';
    search.innerHTML = `
        <i class="ph-magnifying-glass" style="color: var(--color-text-muted);"></i>
        <input type="text" id="dog-search" placeholder="Find dogs nearby..." style="background: transparent; border: none; color: white; width: 100%; outline: none;">
        <i class="ph-sliders" style="color: var(--color-primary); cursor: pointer;" onclick="import('../utils.js').then(m=>m.showToast('Filters coming soon!'))"></i>
    `;
    container.appendChild(search);

    // Mode Switcher
    const modeContainer = document.createElement('div');
    modeContainer.style.display = 'flex';
    modeContainer.style.gap = '10px';
    modeContainer.style.marginBottom = '20px';

    const modes = ['Playdates', 'Dating'];
    let currentMode = 'Playdates';

    modes.forEach(mode => {
        const btn = document.createElement('button');
        btn.className = `btn ${mode === currentMode ? 'btn-primary' : ''}`;
        btn.style.flex = '1';
        if (mode !== currentMode) btn.style.background = 'var(--glass-bg)';
        btn.textContent = mode;
        btn.onclick = () => {
            currentMode = mode;
            updateMode();
        };
        modeContainer.appendChild(btn);
    });
    container.appendChild(modeContainer);

    // List of Dogs
    const listHeader = document.createElement('div');
    listHeader.style.display = 'flex';
    listHeader.style.justifyContent = 'space-between';
    listHeader.style.alignItems = 'center';
    listHeader.style.marginBottom = '15px';
    listHeader.innerHTML = `<h3>Nearby Friends</h3>`;
    container.appendChild(listHeader);

    const list = document.createElement('div');
    list.style.display = 'flex';
    list.style.flexDirection = 'column';
    list.style.gap = '15px';
    list.id = 'dog-list';

    // Fetch Users (excluding self)
    const currentUser = storage.getCurrentUser();
    const allUsers = await storage.getUsers();
    const dogs = allUsers
        .filter(u => u.id !== currentUser.id)
        .map(u => ({
            id: u.id,
            name: u.dog.name,
            breed: u.dog.breed,
            image: u.dog.image,
            distance: 'Unknown distance' // Placeholder as we don't have real location
        }));

    // Pagination State
    let displayedDogs = [];
    let displayCount = 0;
    const PAGE_SIZE = 20;
    let observerTarget = null;

    function renderList(items, reset = true) {
        if (reset) {
            list.innerHTML = '';
            displayCount = 0;
            displayedDogs = items;

            if (items.length === 0) {
                list.innerHTML = `
                    <div style="text-align:center; padding:40px 20px; color:var(--color-text-muted);">
                        <i class="ph-dog" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.5;"></i>
                        <p>No other dogs found yet.</p>
                        <p style="font-size: 0.8rem;">Invite your friends to join!</p>
                    </div>
                `;
                return;
            }
        }

        // Get next batch
        const batch = displayedDogs.slice(displayCount, displayCount + PAGE_SIZE);

        batch.forEach((dog, index) => {
            const item = document.createElement('div');
            // Stagger animation only for the first batch to avoid lag on scroll
            const animClass = reset ? `stagger-${(index % 10) + 1} slide-up` : 'fade-in';
            item.className = `glass-panel hover-lift ${animClass}`;
            item.style.padding = '10px';
            item.style.display = 'flex';
            item.style.alignItems = 'center';
            item.style.gap = '15px';
            item.style.cursor = 'pointer';
            item.onclick = () => window.location.hash = `#profile?id=${dog.id}`;

            const actionIcon = currentMode === 'Playdates' ? 'ph-paw-print' : 'ph-heart';
            const actionColor = currentMode === 'Playdates' ? 'var(--color-primary)' : '#ec4899'; // Pink for dating
            const actionMsg = currentMode === 'Playdates' ? `Playdate request sent to ${dog.name}!` : `Date request sent to ${dog.name}!`;

            item.innerHTML = `
                <img src="${dog.image}" style="width: 60px; height: 60px; border-radius: 12px; object-fit: cover;">
                <div style="flex: 1;">
                    <h4 style="font-size: 1rem;">${dog.name}</h4>
                    <p style="font-size: 0.8rem; color: var(--color-text-muted);">${dog.breed}</p>
                </div>
                <button class="btn-icon" style="background: var(--color-bg-secondary); color: ${actionColor};" onclick="event.stopPropagation(); import('../utils.js').then(m=>m.showToast('${actionMsg}'))">
                    <i class="${actionIcon}"></i>
                </button>
            `;
            list.appendChild(item);
        });

        displayCount += batch.length;

        // Setup Infinite Scroll
        if (observerTarget) observerTarget.remove();

        if (displayCount < displayedDogs.length) {
            observerTarget = document.createElement('div');
            observerTarget.style.height = '20px';
            observerTarget.style.margin = '20px 0';
            observerTarget.innerHTML = '<div class="paw-loader" style="transform:scale(0.5)"><i class="ph-fill ph-paw-print"></i></div>';
            list.appendChild(observerTarget);

            const observer = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting) {
                    observer.disconnect();
                    observerTarget.remove();
                    // Small delay for "loading" feel
                    setTimeout(() => renderList(displayedDogs, false), 500);
                }
            });
            observer.observe(observerTarget);
        }
    }

    function updateMode() {
        // Update buttons
        Array.from(modeContainer.children).forEach(btn => {
            if (btn.textContent === currentMode) {
                btn.className = 'btn btn-primary';
                btn.style.background = '';
            } else {
                btn.className = 'btn';
                btn.style.background = 'var(--glass-bg)';
            }
        });

        // Re-render list
        const searchTerm = searchInput.value.toLowerCase();
        const filtered = dogs.filter(d =>
            d.name.toLowerCase().includes(searchTerm) ||
            d.breed.toLowerCase().includes(searchTerm)
        );
        renderList(filtered, true);
    }

    renderList(dogs, true);
    container.appendChild(list);

    // Search Logic
    const searchInput = search.querySelector('#dog-search');
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = dogs.filter(d =>
            d.name.toLowerCase().includes(term) ||
            d.breed.toLowerCase().includes(term)
        );
        renderList(filtered, true);
    });

    return container;
}
