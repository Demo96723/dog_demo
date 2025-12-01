import { storage } from '../services/storage.js';
import { showToast } from '../utils.js';

export async function profileView() {
    // Parse ID from URL
    const fullHash = window.location.hash.slice(1);
    const [hash, query] = fullHash.split('?');
    const params = new URLSearchParams(query);
    const targetId = params.get('id');

    const currentUser = storage.getCurrentUser(); // This is from session, so it's sync
    let user;
    let isMe = false;

    if (!targetId || targetId === currentUser.id) {
        user = currentUser;
        isMe = true;
    } else {
        user = await storage.getUserById(targetId); // This is now async
        if (!user) {
            showToast('User not found', 'error');
            window.location.hash = '#home';
            return document.createElement('div');
        }
    }

    const dog = user.dog;
    const container = document.createElement('div');
    container.className = 'container fade-in';
    container.style.paddingTop = '0'; // Full bleed header
    container.style.paddingBottom = '80px';

    // Cover Image
    const cover = document.createElement('div');
    cover.style.height = '200px';
    cover.style.background = `url(${dog.image}) center/cover no-repeat`;
    cover.style.position = 'relative';

    // Back button
    const backBtn = document.createElement('button');
    backBtn.className = 'btn-icon';
    backBtn.style.position = 'absolute';
    backBtn.style.top = '20px';
    backBtn.style.left = '20px';
    backBtn.style.background = 'rgba(0,0,0,0.3)';
    backBtn.style.color = 'white';
    backBtn.innerHTML = '<i class="ph-arrow-left"></i>';
    backBtn.onclick = () => window.history.back();
    cover.appendChild(backBtn);

    // Logout Button (Only if me)
    if (isMe) {
        const logoutBtn = document.createElement('button');
        logoutBtn.className = 'btn-icon';
        logoutBtn.style.position = 'absolute';
        logoutBtn.style.top = '20px';
        logoutBtn.style.right = '20px';
        logoutBtn.style.background = 'rgba(0,0,0,0.3)';
        logoutBtn.style.color = 'white';
        logoutBtn.innerHTML = '<i class="ph-sign-out"></i>';
        logoutBtn.onclick = () => {
            storage.logout();
            showToast('Logged out');
            window.location.hash = '#login';
        };
        cover.appendChild(logoutBtn);
    }

    container.appendChild(cover);

    // Profile Card Content (Overlapping)
    const content = document.createElement('div');
    content.className = 'glass-panel slide-up';
    content.style.marginTop = '-40px';
    content.style.borderBottomLeftRadius = '0';
    content.style.borderBottomRightRadius = '0';
    content.style.padding = '20px';
    content.style.minHeight = 'calc(100vh - 160px)'; // Fill rest of screen

    content.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 10px;">
            <div>
                <h1 style="font-size: 2rem; line-height: 1;">${dog.name}</h1>
                <span style="color: var(--color-primary); font-weight: 500;">${dog.breed}</span>
            </div>
            <div style="text-align: right;">
                <span style="font-size: 1.2rem; font-weight: 600;">${dog.age}</span>
            </div>
        </div>

        <div style="display: flex; gap: 10px; margin-bottom: 20px;">
            <span style="background: rgba(16, 185, 129, 0.2); color: var(--color-success); padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600;">
                <i class="ph-shield-check"></i> ${dog.vaccination || 'Unknown'}
            </span>
            <span style="background: rgba(245, 158, 11, 0.2); color: var(--color-warning); padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600;">
                <i class="ph-star"></i> Friendly
            </span>
        </div>

        <div style="display: flex; justify-content: space-between; margin-bottom: 25px; padding: 15px; background: var(--color-bg); border-radius: 16px;">
            <div style="text-align: center;">
                <div id="stat-friends" style="font-weight: 700; font-size: 1.1rem;">${dog.stats.friends}</div>
                <div style="font-size: 0.8rem; color: var(--color-text-muted);">Friends</div>
            </div>
            <div style="width: 1px; background: var(--color-border);"></div>
            <div style="text-align: center;">
                <div id="stat-playdates" style="font-weight: 700; font-size: 1.1rem;">${dog.stats.playdates}</div>
                <div style="font-size: 0.8rem; color: var(--color-text-muted);">Playdates</div>
            </div>
            <div style="width: 1px; background: var(--color-border);"></div>
            <div style="text-align: center;">
                <div id="stat-followers" style="font-weight: 700; font-size: 1.1rem;">${dog.stats.followers}</div>
                <div style="font-size: 0.8rem; color: var(--color-text-muted);">Followers</div>
            </div>
        </div>

        <div style="margin-bottom: 25px;">
            <h3 style="margin-bottom: 10px;">About</h3>
            <p style="color: var(--color-text-muted); line-height: 1.6;">
                ${dog.about}
            </p>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <h3 style="margin: 0;">Personality & Activities</h3>
            ${isMe ? `<button class="btn-icon" id="add-activity-btn"><i class="ph-plus-circle"></i></button>` : ''}
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;" id="activities-list">

                ${(dog.activities || []).map(activity => `
                    <span style="background: var(--color-bg-secondary); padding: 6px 12px; border-radius: 20px; font-size: 0.85rem; color: var(--color-text);">
                        ${activity}
                    </span>
                `).join('')}
            </div>
        </div>

        <div style="margin-bottom: 25px;">
            <h3 style="margin-bottom: 10px;">Photos & Videos</h3>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
                ${(dog.gallery || []).map(img => `
                    <div class="card-zoom" style="border-radius: 12px; height: 120px;">
                        <img src="${img}" style="width: 100%; height: 100%; object-fit: cover;">
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    // Action Buttons
    if (!isMe) {
        const actions = document.createElement('div');
        actions.style.display = 'grid';
        actions.style.gridTemplateColumns = '1fr 1fr';
        actions.style.gap = '15px';
        actions.style.marginBottom = '15px';

        actions.innerHTML = `
            <button class="btn btn-primary" style="width: 100%;" onclick="import('../utils.js').then(m=>m.showToast('Playdate request sent!'))">
                <i class="ph-bone"></i> Playdate
            </button>
            <button class="btn" style="background: var(--color-bg); border: 1px solid var(--color-primary); color: var(--color-primary); width: 100%;" onclick="import('../utils.js').then(m=>m.showToast('Message sent!'))">
                <i class="ph-chat-circle-dots"></i> Message
            </button>
        `;
        content.appendChild(actions);

        // Follow Button
        const isFollowing = currentUser.following.includes(user.id);
        const followBtn = document.createElement('button');
        followBtn.className = 'btn';
        followBtn.style.width = '100%';
        followBtn.style.background = isFollowing ? 'var(--color-success)' : 'var(--color-bg-secondary)';
        followBtn.style.color = isFollowing ? 'white' : 'var(--color-text)';
        followBtn.innerHTML = isFollowing ? '<i class="ph-check"></i> Following' : '<i class="ph-user-plus"></i> Follow';

        followBtn.onclick = async () => {
            const currentFollowersEl = document.getElementById('stat-followers');
            let currentFollowers = parseInt(currentFollowersEl.innerText);

            // To prevent multiple clicks while waiting for API
            followBtn.disabled = true;

            try {
                if (followBtn.innerText.includes('Following')) {
                    // Unfollow
                    await storage.unfollowUser(user.id);
                    followBtn.innerHTML = '<i class="ph-user-plus"></i> Follow';
                    followBtn.style.background = 'var(--color-bg-secondary)';
                    followBtn.style.color = 'var(--color-text)';
                    currentFollowersEl.innerText = currentFollowers - 1;
                    showToast(`Unfollowed ${dog.name}`);
                } else {
                    // Follow
                    await storage.followUser(user.id);
                    followBtn.innerHTML = '<i class="ph-check"></i> Following';
                    followBtn.style.background = 'var(--color-success)';
                    followBtn.style.color = 'white';
                    currentFollowersEl.innerText = currentFollowers + 1;
                    showToast(`You are now following ${dog.name}!`);
                }
            } catch (err) {
                showToast(err.message, 'error');
            } finally {
                followBtn.disabled = false;
            }
        };

        content.appendChild(followBtn);
    } else {
        // Edit Profile Button
        const editBtn = document.createElement('button');
        editBtn.className = 'btn';
        editBtn.style.width = '100%';
        editBtn.style.background = 'var(--color-bg-secondary)';
        editBtn.innerHTML = '<i class="ph-pencil-simple"></i> Edit Profile';

        editBtn.onclick = () => {
            const modal = document.createElement('div');
            modal.className = 'modal-overlay fade-in';
            modal.style.position = 'fixed';
            modal.style.top = '0';
            modal.style.left = '0';
            modal.style.width = '100%';
            modal.style.height = '100%';
            modal.style.background = 'rgba(0,0,0,0.8)';
            modal.style.zIndex = '2000';
            modal.style.display = 'flex';
            modal.style.alignItems = 'center';
            modal.style.justifyContent = 'center';
            modal.style.padding = '20px';

            modal.innerHTML = `
                <div class="glass-panel slide-up" style="width: 100%; max-width: 500px; padding: 25px; background: var(--color-bg); max-height: 90vh; overflow-y: auto;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                        <h3 style="margin: 0;">Edit Profile</h3>
                        <button class="btn-icon" id="close-modal"><i class="ph-x"></i></button>
                    </div>

                    <div style="margin-bottom: 20px; text-align: center;">
                        <div style="position: relative; width: 100px; height: 100px; margin: 0 auto 10px;">
                            <img id="preview-image" src="${dog.image}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: 3px solid var(--color-primary);">
                            <label for="file-upload" style="position: absolute; bottom: 0; right: 0; background: var(--color-primary); color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer;">
                                <i class="ph-camera"></i>
                            </label>
                            <input type="file" id="file-upload" accept="image/*" style="display: none;">
                        </div>
                        <p style="font-size: 0.8rem; color: var(--color-text-muted);">Tap camera to upload new photo</p>
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 15px;">
                        <div>
                            <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">Dog's Name</label>
                            <input type="text" id="edit-dog-name" value="${dog.name}" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--color-border); background: var(--glass-bg); color: var(--color-text);">
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                            <div>
                                <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">Breed</label>
                                <input type="text" id="edit-breed" value="${dog.breed}" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--color-border); background: var(--glass-bg); color: var(--color-text);">
                            </div>
                            <div>
                                <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">Age</label>
                                <input type="text" id="edit-age" value="${dog.age}" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--color-border); background: var(--glass-bg); color: var(--color-text);">
                            </div>
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">About</label>
                            <textarea id="edit-about" rows="3" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--color-border); background: var(--glass-bg); color: var(--color-text); resize: none;">${dog.about}</textarea>
                        </div>
                         <div>
                            <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">Owner Name</label>
                            <input type="text" id="edit-owner-name" value="${user.name || ''}" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--color-border); background: var(--glass-bg); color: var(--color-text);">
                        </div>
                    </div>

                    <button id="save-profile" class="btn btn-primary" style="width: 100%; margin-top: 25px;">Save Changes</button>
                </div>
            `;

            document.body.appendChild(modal);

            // Event Handlers
            modal.querySelector('#close-modal').onclick = () => modal.remove();

            // Image Upload Handler
            const fileInput = modal.querySelector('#file-upload');
            const previewImg = modal.querySelector('#preview-image');
            let newImageBase64 = null;

            fileInput.onchange = (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (readerEvent) => {
                        newImageBase64 = readerEvent.target.result;
                        previewImg.src = newImageBase64;
                    };
                    reader.readAsDataURL(file);
                }
            };

            // Save Handler
            modal.querySelector('#save-profile').onclick = async () => {
                const updatedData = {
                    name: modal.querySelector('#edit-owner-name').value,
                    dog: {
                        name: modal.querySelector('#edit-dog-name').value,
                        breed: modal.querySelector('#edit-breed').value,
                        age: modal.querySelector('#edit-age').value,
                        about: modal.querySelector('#edit-about').value,
                        image: newImageBase64 || dog.image // Use new image or keep old one
                    }
                };

                try {
                    await storage.updateUser(updatedData);
                    showToast('Profile updated successfully!');
                    modal.remove();
                    // Re-render the profile view to show changes
                    const newProfileView = await profileView();
                    container.replaceWith(newProfileView);
                } catch (err) {
                    showToast(err.message, 'error');
                }
            };
        };
        content.appendChild(editBtn);

        // Add Activity Button Listener
        const addActivityBtn = content.querySelector('#add-activity-btn');
        if (addActivityBtn) {
            addActivityBtn.onclick = () => openActivityModal(user, dog, container);
        }
    }

    container.appendChild(content);
    return container;
}

// Function to open the activity modal
async function openActivityModal(user, dog, containerToRefresh) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay fade-in';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.background = 'rgba(0,0,0,0.8)';
    modal.style.zIndex = '2000';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.padding = '20px';

    modal.innerHTML = `
        <div class="glass-panel slide-up" style="width: 100%; max-width: 400px; padding: 25px; background: var(--color-bg);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="margin: 0;">Add New Activity</h3>
                <button class="btn-icon" id="close-activity-modal"><i class="ph-x"></i></button>
            </div>

            <div style="display: flex; flex-direction: column; gap: 15px;">
                <div>
                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">Activity Name</label>
                    <input type="text" id="new-activity-name" placeholder="e.g., Fetch, Swimming, Agility Training" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--color-border); background: var(--glass-bg); color: var(--color-text);">
                </div>
            </div>

            <button id="save-activity" class="btn btn-primary" style="width: 100%; margin-top: 25px;">Add Activity</button>
        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector('#close-activity-modal').onclick = () => modal.remove();

    modal.querySelector('#save-activity').onclick = async () => {
        const newActivityName = modal.querySelector('#new-activity-name').value.trim();

        if (newActivityName) {
            const updatedActivities = [...dog.activities, newActivityName];
            const updatedData = {
                dog: {
                    ...dog,
                    activities: updatedActivities
                }
            };

            try {
                await storage.updateUser(updatedData);
                showToast('Activity added successfully!');
                modal.remove();
                // Re-render the profile view to show changes
                const newProfileView = await profileView();
                containerToRefresh.replaceWith(newProfileView);
            } catch (err) {
                showToast(err.message, 'error');
            }
        } else {
            showToast('Activity name cannot be empty!', 'error');
        }
    };
}

