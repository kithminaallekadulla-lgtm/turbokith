// DOM Elements
const videoGrid = document.getElementById('video-grid');

// Fetch Videos
async function fetchVideos() {
    // 1. Check config.js (preferred for public site)
    let activeChannelId = CONFIG.channelId;

    // Fallback: Check localStorage in case user set it old way (optional support)
    if (!activeChannelId) {
        activeChannelId = localStorage.getItem('turbokith_channel_id');
    }

    // If NO ID is found, just do nothing or show a placeholder message.
    // NO POPUPS.
    if (!activeChannelId || activeChannelId.length < 5) {
        videoGrid.innerHTML = `
            <div class="error-state">
                <p>Waiting for Channel Setup...</p>
                <p style="font-size:0.8rem; color:#666;">(Edit config.js to add Channel ID)</p>
            </div>`;
        return;
    }

    try {
        const response = await fetch(`${CONFIG.rssUrl}${activeChannelId}`);
        const data = await response.json();

        if (data.status === 'ok') {
            renderVideos(data.items);
        } else {
            console.error('Failed to fetch videos:', data.message);
            videoGrid.innerHTML = `
                <div class="error-state">
                    <p>No videos found or invalid Channel ID.</p>
                </div>`;
        }
    } catch (error) {
        console.error('Error:', error);
        videoGrid.innerHTML = '<p class="error">Unable to load videos right now.</p>';
    }
}

// Render Video Cards
function renderVideos(videos) {
    if (!videos || videos.length === 0) {
        videoGrid.innerHTML = '<p>No videos found yet.</p>';
        return;
    }

    videoGrid.innerHTML = videos.map(video => {
        // Create high-res thumbnail URL if possible
        const videoId = video.guid.split(':')[2];
        const thumbnail = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

        return `
            <a href="${video.link}" target="_blank" class="video-card">
                <div class="thumbnail-wrapper">
                    <img src="${thumbnail}" alt="${video.title}">
                </div>
                <div class="video-info">
                    <div class="video-title">${video.title}</div>
                    <div class="video-meta">
                        <span>${new Date(video.pubDate).toLocaleDateString()}</span>
                        <span>Watch <i data-lucide="external-link" style="width:12px; height:12px; display:inline;"></i></span>
                    </div>
                </div>
            </a>
        `;
    }).join('');

    // Re-initialize icons
    if (window.lucide) {
        lucide.createIcons();
    }
}

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    fetchVideos();
});
