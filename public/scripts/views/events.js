import { showToast } from '../utils.js';

export async function eventsView() {
    const container = document.createElement('div');
    container.className = 'container fade-in';
    container.style.paddingTop = '20px';

    // Header & Emergency Button
    const header = document.createElement('header');
    header.style.marginBottom = '20px';
    header.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
            <h2>Events & Extras</h2>
            <button class="btn" style="background: var(--color-danger); color: white; padding: 8px 12px; font-size: 0.85rem; display: flex; align-items: center; gap: 5px;" onclick="import('../utils.js').then(m=>m.showToast('Calling Vet Emergency Services...', 'error'))">
                <i class="ph-phone"></i> Emergency
            </button>
        </div>
    `;
    container.appendChild(header);

    // Tabs
    const tabsContainer = document.createElement('div');
    tabsContainer.style.display = 'flex';
    tabsContainer.style.gap = '10px';
    tabsContainer.style.marginBottom = '20px';
    tabsContainer.style.overflowX = 'auto';
    tabsContainer.className = 'no-scrollbar';

    const tabs = ['Events', 'Adoption', 'Store'];
    let activeTab = 'Events';

    function renderTabs() {
        tabsContainer.innerHTML = '';
        tabs.forEach(tab => {
            const btn = document.createElement('button');
            btn.className = `btn ${tab === activeTab ? 'btn-primary' : ''}`;
            if (tab !== activeTab) btn.style.background = 'var(--glass-bg)';
            btn.style.whiteSpace = 'nowrap';
            btn.textContent = tab;
            btn.onclick = () => {
                activeTab = tab;
                renderTabs();
                renderContent();
            };
            tabsContainer.appendChild(btn);
        });
    }
    renderTabs();
    container.appendChild(tabsContainer);

    // Content Area
    const contentArea = document.createElement('div');
    contentArea.style.display = 'flex';
    contentArea.style.flexDirection = 'column';
    contentArea.style.gap = '20px';
    container.appendChild(contentArea);

    function renderContent() {
        contentArea.innerHTML = '';
        contentArea.className = 'fade-in'; // Re-trigger fade in

        if (activeTab === 'Events') {
            renderEvents();
        } else if (activeTab === 'Adoption') {
            renderAdoption();
        } else if (activeTab === 'Store') {
            renderStore();
        }
    }

    function renderEvents() {
        contentArea.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: var(--color-text-muted);">
                <i class="ph-calendar-x" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.5;"></i>
                <h3>No Upcoming Events</h3>
                <p>Check back later for meetups and shows!</p>
            </div>
        `;
    }

    function renderAdoption() {
        contentArea.innerHTML = `
            <div style="padding: 10px; background: rgba(245, 158, 11, 0.1); border-radius: 12px; color: var(--color-warning); margin-bottom: 10px; font-size: 0.9rem;"><i class="ph-heart"></i> Give a dog a forever home!</div>
            <div style="text-align: center; padding: 40px 20px; color: var(--color-text-muted);">
                <i class="ph-dog" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.5;"></i>
                <h3>No Dogs Available</h3>
                <p>All our furry friends have found homes!</p>
            </div>
        `;
    }

    function renderStore() {
        contentArea.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: var(--color-text-muted);">
                <i class="ph-storefront" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.5;"></i>
                <h3>Store Closed</h3>
                <p>We are restocking our shelves. Come back soon!</p>
            </div>
        `;
    }

    renderContent();
    return container;
}
