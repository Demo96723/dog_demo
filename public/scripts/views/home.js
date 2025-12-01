import { storage } from '../services/storage.js';
import { showToast } from '../utils.js';

export async function homeView() {
    const container = document.createElement('div');
    container.className = 'container fade-in';
    container.style.paddingTop = '20px';
    container.style.paddingBottom = '80px'; // Space for FAB

    // Header
    const header = document.createElement('header');
    header.style.marginBottom = '20px';
    header.style.display = 'flex';
    header.style.justifyContent = 'space-between';
    header.style.alignItems = 'center';
    header.innerHTML = `
        <h2>Community Feed</h2>
        <button class="btn-icon" onclick="alert('Notifications coming soon!')"><i class="ph-bell"></i></button>
    `;
    container.appendChild(header);

    // Stories (Horizontal Scroll)
    const stories = document.createElement('div');
    stories.style.display = 'flex';
    stories.style.gap = '15px';
    stories.style.overflowX = 'auto';
    stories.style.paddingBottom = '15px';
    stories.style.marginBottom = '20px';
    stories.className = 'no-scrollbar';

    // Add User Story
    const addStory = document.createElement('div');
    addStory.style.display = 'flex';
    addStory.style.flexDirection = 'column';
    addStory.style.alignItems = 'center';
    addStory.style.gap = '5px';
    addStory.style.cursor = 'pointer';
    addStory.innerHTML = `
        <div style="width:60px; height:60px; border-radius:50%; border:2px solid var(--color-primary); padding:2px;">
            <div style="width:100%; height:100%; background:var(--color-bg-secondary); border-radius:50%; display:flex; align-items:center; justify-content:center;">
                <i class="ph-plus" style="color:var(--color-primary);"></i>
            </div>
        </div>
        <span style="font-size:0.75rem;">Add Story</span>
    `;
    addStory.onclick = () => showToast('Camera feature coming soon!', 'info');
    stories.appendChild(addStory);

    container.appendChild(stories);

    // Feed Container
    const feed = document.createElement('div');
    feed.style.display = 'flex';
    feed.style.flexDirection = 'column';
    feed.style.gap = '20px';
    container.appendChild(feed);

    // Feed State
    let displayedPosts = [];
    let displayCount = 0;
    const PAGE_SIZE = 10;
    let observerTarget = null;

    async function renderFeed(reset = true) { // Make this async
        if (reset) {
            feed.innerHTML = '';
            displayCount = 0;
            displayedPosts = await storage.getFeed(); // Await the feed

            if (displayedPosts.length === 0) {
                feed.innerHTML = `
                    <div style="text-align: center; padding: 40px 20px; color: var(--color-text-muted);">
                        <i class="ph-users" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.5;"></i>
                        <h3>Your feed is empty</h3>
                        <p>Follow some dogs in Discover to see their posts here!</p>
                        <button class="btn btn-primary" style="margin-top: 20px;" onclick="window.location.hash='#discover'">Find Friends</button>
                    </div>
                `;
                return;
            }
        }

        const batch = displayedPosts.slice(displayCount, displayCount + PAGE_SIZE);

        batch.forEach((post, index) => {
            const card = document.createElement('article');
            // Stagger only on reset
            const animClass = reset ? `stagger-${(index % 5) + 1} slide-up` : 'fade-in';
            card.className = `glass-panel ${animClass}`;
            card.style.overflow = 'hidden';

            const likeBtnId = `like-${post.id}`;
            const isLiked = post.isLiked || false;
            const heartIconClass = isLiked ? 'ph-heart-fill' : 'ph-heart';
            const heartColor = isLiked ? 'var(--color-primary)' : 'var(--color-text)';

            // Ensure we have an ID for the profile link
            const profileLink = post.author.id ? `#profile?id=${post.author.id}` : '#profile';

            card.innerHTML = `
                <div style="padding: 15px; display: flex; align-items: center; gap: 10px; cursor: pointer;" onclick="window.location.hash='${profileLink}'">
                    <img src="${post.author.image}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                    <div>
                        <h4 style="font-size: 0.9rem;">${post.author.name}</h4>
                        <span style="font-size: 0.75rem; color: var(--color-text-muted);">${post.time}</span>
                    </div>
                    <button class="btn-icon" style="margin-left: auto;" onclick="event.stopPropagation()"><i class="ph-dots-three"></i></button>
                </div>
                <div class="card-zoom" style="cursor: pointer;">
                    ${post.type === 'video'
                    ? `<video src="${post.video}" controls style="width: 100%; height: 300px; object-fit: cover; display: block;"></video>`
                    : `<img src="${post.image}" style="width: 100%; height: 300px; object-fit: cover; display: block;">`
                }
                </div>
                <div style="padding: 15px;">
                    <div style="display: flex; gap: 15px; margin-bottom: 10px;">
                        <button id="${likeBtnId}" class="btn-action" style="display: flex; align-items: center; gap: 5px; color: ${heartColor}; transition: color 0.2s;">
                            <i class="${heartIconClass}" style="font-size: 1.2rem;"></i> <span>${post.likes}</span>
                        </button>
                        <button class="btn-action" style="display: flex; align-items: center; gap: 5px; color: var(--color-text);">
                            <i class="ph-chat-circle" style="font-size: 1.2rem;"></i> <span>${post.comments}</span>
                        </button>
                        <button style="margin-left: auto;" onclick="navigator.share({title: 'Dog', text: '${post.caption}'}).catch(()=> console.log('Share failed'))">
                            <i class="ph-share-network" style="font-size: 1.2rem;"></i>
                        </button>
                    </div>
                    <p style="font-size: 0.95rem;">
                        <span style="font-weight: 600; cursor: pointer;" onclick="window.location.hash='${profileLink}'">${post.author.name}</span> ${post.caption}
                    </p>
                </div>
            `;

            // Like Handler
            const likeBtn = card.querySelector(`#${likeBtnId}`);
            likeBtn.onclick = async (e) => {
                e.stopPropagation();
                e.preventDefault();

                // Optimistic UI Update
                const isNowLiked = !likeBtn.querySelector('i').classList.contains('ph-heart-fill');
                const likeCountSpan = likeBtn.querySelector('span');
                let currentCount = parseInt(likeCountSpan.innerText);

                // Update Icon
                const icon = likeBtn.querySelector('i');
                icon.className = isNowLiked ? 'ph-heart-fill' : 'ph-heart';
                likeBtn.style.color = isNowLiked ? 'var(--color-primary)' : 'var(--color-text)';

                // Update Count
                likeCountSpan.innerText = isNowLiked ? currentCount + 1 : currentCount - 1;

                // Animate
                icon.style.transform = 'scale(1.2)';
                setTimeout(() => icon.style.transform = 'scale(1)', 200);

                // Persist (Non-blocking) - Now it is blocking within the async handler
                (async () => {
                    try {
                        await storage.toggleLike(post.id);
                    } catch (err) {
                        console.error('Like failed', err);
                        // Revert UI if needed
                        likeCountSpan.innerText = currentCount;
                        icon.className = !isNowLiked ? 'ph-heart-fill' : 'ph-heart';
                        likeBtn.style.color = !isNowLiked ? 'var(--color-primary)' : 'var(--color-text)';
                    }
                })();
            };

            // Comment Handler
            const commentBtn = card.querySelectorAll('.btn-action')[1]; // The second button
            commentBtn.onclick = (e) => {
                e.stopPropagation();
                openCommentsModal(post);
            };

            feed.appendChild(card);
        });

        displayCount += batch.length;

        // Infinite Scroll Observer
        if (observerTarget) observerTarget.remove();

        if (displayCount < displayedPosts.length) {
            observerTarget = document.createElement('div');
            observerTarget.style.height = '40px';
            observerTarget.style.display = 'flex';
            observerTarget.style.justifyContent = 'center';
            observerTarget.style.alignItems = 'center';
            observerTarget.innerHTML = '<div class="paw-loader" style="transform:scale(0.6)"><i class="ph-fill ph-paw-print"></i></div>';
            feed.appendChild(observerTarget);

            const observer = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting) {
                    observer.disconnect();
                    observerTarget.remove();
                    setTimeout(() => renderFeed(false), 500);
                }
            });
            observer.observe(observerTarget);
        }
    }

    renderFeed();

    // Floating Action Button (FAB) for New Post
    const fab = document.createElement('button');
    fab.className = 'btn-primary';
    fab.style.position = 'fixed';
    fab.style.bottom = '90px';
    fab.style.right = '20px';
    fab.style.width = '56px';
    fab.style.height = '56px';
    fab.style.borderRadius = '50%';
    fab.style.display = 'flex';
    fab.style.alignItems = 'center';
    fab.style.justifyContent = 'center';
    fab.style.boxShadow = '0 4px 12px rgba(249, 115, 22, 0.4)';
    fab.style.zIndex = '100';
    fab.innerHTML = '<i class="ph-plus" style="font-size: 1.5rem;"></i>';

    fab.onclick = () => {
        // Create Modal
        const modal = document.createElement('div');
        modal.style.position = 'fixed';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.width = '100%';
        modal.style.height = '100%';
        modal.style.background = 'rgba(0,0,0,0.8)';
        modal.style.backdropFilter = 'blur(5px)';
        modal.style.zIndex = '2000';
        modal.style.display = 'flex';
        modal.style.alignItems = 'center';
        modal.style.justifyContent = 'center';
        modal.style.padding = '20px';

        modal.innerHTML = `
            <div class="glass-panel slide-up" style="width: 100%; max-width: 400px; padding: 20px; background: var(--color-bg);">
                <h3 style="margin-bottom: 15px;">Create New Post</h3>
                <textarea id="post-caption" placeholder="What's on your dog's mind?" style="width: 100%; height: 100px; background: var(--glass-bg); border: 1px solid var(--color-border); border-radius: 12px; padding: 10px; color: white; margin-bottom: 15px; resize: none;"></textarea>
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 5px; font-size: 0.9rem; color: var(--color-text-muted);">Photo URL (Optional)</label>
                    <input type="text" id="post-image" placeholder="https://..." value="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=600&q=80" style="width: 100%; background: var(--glass-bg); border: 1px solid var(--color-border); border-radius: 8px; padding: 8px; color: white;">
                </div>
                <div style="display: flex; gap: 10px;">
                    <button id="cancel-post" class="btn" style="flex: 1; background: var(--glass-bg);">Cancel</button>
                    <button id="submit-post" class="btn btn-primary" style="flex: 1;">Post</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector('#cancel-post').onclick = () => modal.remove();

        modal.querySelector('#submit-post').onclick = async () => {
            const caption = modal.querySelector('#post-caption').value;
            const image = modal.querySelector('#post-image').value;

            if (!caption) {
                showToast('Please write a caption!', 'error');
                return;
            }

            try {
                const newPost = {
                    caption: caption,
                    image: image || 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=600&q=80',
                    // Other properties will be set by the backend
                };

                await storage.addPost(newPost);

                // Prepend to feed immediately (Optimistic)
                await renderFeed(true);

                modal.remove();
                showToast('Post created successfully!');
            } catch (err) {
                showToast(err.message, 'error');
            }
        };
    };

    container.appendChild(fab);

    // Comments Modal Helper
    function openCommentsModal(post) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay fade-in';
        modal.style.position = 'fixed';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.width = '100%';
        modal.style.height = '100%';
        modal.style.background = 'rgba(0,0,0,0.6)';
        modal.style.backdropFilter = 'blur(4px)';
        modal.style.zIndex = '2000';
        modal.style.display = 'flex';
        modal.style.alignItems = 'end'; // Bottom sheet on mobile
        modal.style.justifyContent = 'center';

        // Responsive adjustment for desktop
        if (window.innerWidth > 768) {
            modal.style.alignItems = 'center';
        }

        const content = document.createElement('div');
        content.className = 'glass-panel slide-up';
        content.style.width = '100%';
        content.style.maxWidth = '500px';
        content.style.height = '80vh';
        content.style.background = 'var(--color-bg)';
        content.style.borderTopLeftRadius = '20px';
        content.style.borderTopRightRadius = '20px';
        content.style.display = 'flex';
        content.style.flexDirection = 'column';
        content.style.overflow = 'hidden';
        if (window.innerWidth > 768) {
            content.style.height = '600px';
            content.style.borderRadius = '20px';
        }

        // Header
        const header = document.createElement('div');
        header.style.padding = '15px';
        header.style.borderBottom = '1px solid var(--color-border)';
        header.style.display = 'flex';
        header.style.justifyContent = 'space-between';
        header.style.alignItems = 'center';
        header.innerHTML = `
            <h3 style="margin:0;">Comments</h3>
            <button class="btn-icon"><i class="ph-x"></i></button>
        `;
        header.querySelector('button').onclick = () => modal.remove();
        content.appendChild(header);

        // Comments List
        const list = document.createElement('div');
        list.style.flex = '1';
        list.style.overflowY = 'auto';
        list.style.padding = '15px';
        list.style.display = 'flex';
        list.style.flexDirection = 'column';
        list.style.gap = '15px';
        content.appendChild(list);

        async function renderComments() {
            const comments = await storage.getComments(post.id);
            list.innerHTML = '';
            if (comments.length === 0) {
                list.innerHTML = `
                    <div style="text-align:center; color:var(--color-text-muted); margin-top:50px;">
                        <i class="ph-chat-circle-dots" style="font-size:3rem; opacity:0.5;"></i>
                        <p>No comments yet. Be the first!</p>
                    </div>
                `;
                return;
            }

            comments.forEach(c => {
                const item = document.createElement('div');
                item.style.display = 'flex';
                item.style.gap = '10px';
                item.innerHTML = `
                    <img src="${c.userImage}" style="width:32px; height:32px; border-radius:50%; object-fit:cover;">
                    <div style="flex:1;">
                        <div style="background:var(--glass-bg); padding:8px 12px; border-radius:12px; border-bottom-left-radius:2px;">
                            <span style="font-weight:600; font-size:0.9rem;">${c.username}</span>
                            <p style="margin:2px 0 0 0; font-size:0.95rem;">${c.text}</p>
                        </div>
                        <span style="font-size:0.75rem; color:var(--color-text-muted); margin-left:5px;">${new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                `;
                list.appendChild(item);
            });
            list.scrollTop = list.scrollHeight;
        }
        renderComments();

        // Input Area
        const inputArea = document.createElement('div');
        inputArea.style.padding = '15px';
        inputArea.style.borderTop = '1px solid var(--color-border)';
        inputArea.style.display = 'flex';
        inputArea.style.gap = '10px';
        inputArea.innerHTML = `
            <input type="text" placeholder="Add a comment..." style="flex:1; background:var(--glass-bg); border:1px solid var(--color-border); border-radius:20px; padding:10px 15px; color:var(--color-text);">
            <button class="btn-primary" style="border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center;"><i class="ph-paper-plane-right"></i></button>
        `;

        const input = inputArea.querySelector('input');
        const sendBtn = inputArea.querySelector('button');

        const submitComment = async () => {
            const text = input.value.trim();
            if (!text) return;

            const originalText = input.value;
            input.value = '';
            input.disabled = true;
            sendBtn.disabled = true;

            try {
                await storage.addComment(post.id, text);
                await renderComments(); // Re-fetch from storage
            } catch (err) {
                showToast(err.message, 'error');
                input.value = originalText; // Restore input
            } finally {
                input.disabled = false;
                sendBtn.disabled = false;
                input.focus();
            }
        };

        sendBtn.onclick = submitComment;
        input.onkeypress = (e) => {
            if (e.key === 'Enter') submitComment();
        };

        content.appendChild(inputArea);
        modal.appendChild(content);
        document.body.appendChild(modal);
    }

    return container;
}
