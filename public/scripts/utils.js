export function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'glass-panel slide-up';
    toast.style.position = 'fixed';
    toast.style.top = '20px';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%)';
    toast.style.padding = '12px 24px';
    toast.style.zIndex = '2000';
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.gap = '10px';
    toast.style.minWidth = '300px';
    toast.style.justifyContent = 'center';

    const icon = type === 'success' ? 'ph-check-circle' : 'ph-info';
    const color = type === 'success' ? 'var(--color-success)' : 'var(--color-primary)';

    toast.innerHTML = `
        <i class="${icon}" style="color: ${color}; font-size: 1.2rem;"></i>
        <span style="font-weight: 500;">${message}</span>
    `;

    document.body.appendChild(toast);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(-20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
