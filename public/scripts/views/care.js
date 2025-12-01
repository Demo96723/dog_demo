import { storage } from '../services/storage.js';
import { showToast } from '../utils.js';

export async function careView() {
    const container = document.createElement('div');
    container.className = 'container fade-in';
    container.style.paddingTop = '20px';

    const header = document.createElement('header');
    header.innerHTML = `
        <h2>Dog Care Hub</h2>
        <p style="color: var(--color-text-muted); margin-top: 5px;">Manage your dog's health & happiness</p>
    `;
    container.appendChild(header);

    const careServices = [
        { title: 'Food & Nutrition', icon: 'ph-bone', color: '#F97316' },
        { title: 'Vaccination', icon: 'ph-syringe', color: '#EF4444' },
        { title: 'Vet Consult', icon: 'ph-stethoscope', color: '#3B82F6' },
        { title: 'Grooming', icon: 'ph-scissors', color: '#8B5CF6' }
    ];

    const grid = document.createElement('div');
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
    grid.style.gap = '15px';
    grid.style.marginTop = '25px';

    careServices.forEach((service, index) => {
        const card = document.createElement('div');
        card.className = `glass-panel hover-lift stagger-${index + 1} slide-up`;
        card.style.padding = '20px';
        card.style.display = 'flex';
        card.style.flexDirection = 'column';
        card.style.alignItems = 'center';
        card.style.textAlign = 'center';
        card.style.gap = '10px';

        let actionText = 'View Details';
        let subText = 'Manage';

        if (service.title.includes('Food')) {
            actionText = 'Order Food';
            subText = 'Recommended Diets';
        } else if (service.title.includes('Vaccination')) {
            actionText = 'Tracker';
            subText = 'Automated Reminders';
        } else if (service.title.includes('Vet')) {
            actionText = 'Consult Vet';
            subText = 'Online & Records';
        } else if (service.title.includes('Grooming')) {
            actionText = 'Book Session';
            subText = 'Spa & Care';
        }

        card.innerHTML = `
            <div style="
                width: 60px; 
                height: 60px; 
                border-radius: 50%; 
                background: ${service.color}20; 
                color: ${service.color};
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.75rem;
                margin-bottom: 5px;
            ">
                <i class="${service.icon}"></i>
            </div>
            <h3 style="font-size: 1rem;">${service.title}</h3>
            <p style="font-size: 0.8rem; color: var(--color-text-muted); margin-bottom: 10px;">${subText}</p>
            <button class="btn" style="background: ${service.color}20; color: ${service.color}; font-size: 0.85rem; padding: 6px 16px; width: 100%;">
                ${actionText}
            </button>
        `;

        card.querySelector('button').onclick = (e) => {
            e.stopPropagation();
            showToast(`${actionText} feature coming soon!`);
        };

        grid.appendChild(card);
    });

    container.appendChild(grid);

    // Upcoming Reminders Section
    const reminders = await storage.getReminders();
    const remindersSection = document.createElement('div');
    remindersSection.style.marginTop = '30px';
    remindersSection.className = 'slide-up stagger-5';

    let remindersHTML = '<h3 style="margin-bottom: 15px;">Upcoming Reminders</h3>';

    if (reminders.length === 0) {
        remindersHTML += `
            <div class="glass-panel" style="padding: 20px; text-align: center; color: var(--color-text-muted);">
                <p>No active reminders.</p>
                <button class="btn" style="margin-top: 10px; font-size: 0.8rem; background: var(--glass-bg);" onclick="import('../utils.js').then(m=>m.showToast('Add Reminder coming soon!'))">+ Add Reminder</button>
            </div>
        `;
    } else {
        remindersHTML += '<div class="glass-panel" style="padding: 15px;">';
        reminders.forEach(reminder => {
            const color = reminder.type === 'warning' ? 'var(--color-warning)' : 'var(--color-secondary)';
            remindersHTML += `
                <div id="reminder-${reminder.id}" style="display: flex; gap: 15px; align-items: center; margin-bottom: 15px; transition: all 0.3s ease;">
                    <div style="background: ${color}; width: 4px; height: 40px; border-radius: 2px;"></div>
                    <div>
                        <h4 style="font-size: 0.95rem;">${reminder.title}</h4>
                        <span style="font-size: 0.8rem; color: var(--color-text-muted);">${reminder.date}</span>
                    </div>
                    <button class="btn-icon" style="margin-left: auto;" onclick="this.parentElement.style.opacity='0'; setTimeout(()=>this.parentElement.remove(), 300); (async () => { await import('../services/storage.js').then(m=>m.storage.completeReminder('${reminder.id}')); await import('../utils.js').then(m=>m.showToast('Reminder completed!'))})();"><i class="ph-check"></i></button>
                </div>
            `;
        });
        remindersHTML += '</div>';
    }

    remindersSection.innerHTML = remindersHTML;
    container.appendChild(remindersSection);

    return container;
}
