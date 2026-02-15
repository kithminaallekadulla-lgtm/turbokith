// Configuration
const CONFIG = {
    // Ideally, this should be the channel ID for @TURBOKITH-j7n
    // Since we couldn't resolve it automatically, we use a placeholder or localStorage
    channelId: localStorage.getItem('turbokith_channel_id') || 'UCxxxxxxxxxxxxxxxxxxxxxxx', 
    rssUrl: 'https://api.rss2json.com/v1/api.json?rss_url=https://www.youtube.com/feeds/videos.xml?channel_id=',
    tiktokUser: 'whitemousegaming'
};

// DOM Elements
const videoGrid = document.getElementById('video-grid');
const modal = document.getElementById('config-modal');
const channelInput = document.getElementById('channel-id-input');
const saveBtn = document.getElementById('save-config-btn');
const closeModalBtn = document.getElementById('close-modal-btn');

// Fetch Videos
async function fetchVideos() {
    // If no valid ID is set (simple check for length/prefix), show modal
    if (!CONFIG.channelId || CONFIG.channelId.includes('xxx') || CONFIG.channelId.length < 10) {
        // Only show modal if we haven't shown it this session or user explicitly requested
        // For now, let's use a fallback demo channel (e.g., a gaming channel) if not set, 
        // but prompt the user to change it.
        // Actually, let's just show the modal for first-time setup.
        modal.classList.remove('hidden');
        return;
    }

    try {
        const response = await fetch(`${CONFIG.rssUrl}${CONFIG.channelId}`);
        const data = await response.json();

        if (data.status === 'ok') {
            renderVideos(data.items);
        } else {
            console.error('Failed to fetch videos:', data.message);
            videoGrid.innerHTML = `
                <div class="error-state">
                    <p>Could not load videos. Please check your Channel ID.</p>
                    <button onclick="openConfig()">Update Channel ID</button>
                </div>`;
        }
    } catch (error) {
        console.error('Error:', error);
        videoGrid.innerHTML = '<p class="error">Error loading videos. Please try again later.</p>';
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
        // RSS feed gives hqdefault usually.
        // video.guid is usually "yt:video:VIDEO_ID"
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
                        <span>Watch Now <i data-lucide="external-link" style="width:12px; height:12px; display:inline;"></i></span>
                    </div>
                </div>
            </a>
        `;
    }).join('');

    // Re-initialize icons for new content if needed (though we used simple HTML here)
    if (window.lucide) {
        lucide.createIcons();
    }
}

// Event Listeners
saveBtn.addEventListener('click', () => {
    const newId = channelInput.value.trim();
    if (newId && newId.startsWith('UC')) {
        CONFIG.channelId = newId;
        localStorage.setItem('turbokith_channel_id', newId);
        modal.classList.add('hidden');
        fetchVideos();
    } else {
        alert('Please enter a valid YouTube Channel ID starting with "UC"');
    }
});

closeModalBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
    // Load demo videos or empty state
    videoGrid.innerHTML = '<p>Please configure your Channel ID to see videos.</p>';
});

// Helper to open config
window.openConfig = () => {
    modal.classList.remove('hidden');
};

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    // If ID is already saved, load videos
    if (CONFIG.channelId && !CONFIG.channelId.includes('xxx')) {
        fetchVideos();
    } else {
        // Show modal or wait
        modal.classList.remove('hidden');
    }
});
