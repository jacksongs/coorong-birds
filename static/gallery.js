// Gallery JavaScript
let currentImage = null;
let currentZoom = 1;
let isZoomed = false;
let panX = 0;
let panY = 0;
let isPanning = false;
let hasDragged = false;
let panStartX = 0;
let panStartY = 0;
let panStartPanX = 0;
let panStartPanY = 0;

// Zoom levels: 1x, 1.5x, 2x, 3x, 4x
const zoomLevels = [1, 1.5, 2, 3, 4];

const previewContainer = document.getElementById('preview-container');
const previewImage = document.getElementById('preview-image');
const previewVideo = document.getElementById('preview-video');
const previewPlaceholder = document.getElementById('preview-placeholder');
const infoPanel = document.getElementById('info-panel');

// Initialize timelines
function initTimelines() {
    const allTimeline = document.getElementById('all-timeline-content');
    const processedTimeline = document.getElementById('processed-timeline-content');
    
    // All images timeline
    timelineData.forEach((item, index) => {
        const div = document.createElement('div');
        const isVideo = item.path.toLowerCase().endsWith('.mp4') || item.path.toLowerCase().endsWith('.mov');
        div.className = `timeline-item ${item.isBurst ? 'burst' : ''} ${isVideo ? 'video' : ''}`;
        div.dataset.index = index;
        div.dataset.path = item.path;
        div.dataset.timestamp = item.timestamp;
        
        if (isVideo && !item.thumbnail) {
            div.style.width = '40px';
            div.style.height = '30px';
            div.style.backgroundColor = '#333';
            div.style.display = 'flex';
            div.style.alignItems = 'center';
            div.style.justifyContent = 'center';
        } else {
            const img = document.createElement('img');
            img.className = 'timeline-thumb';
            // Use Hugo image processing for thumbnails
            img.src = item.thumbnail ? `/thumbnails/${item.thumbnail}` : item.path;
            img.alt = item.path;
            img.onerror = function() {
                this.src = item.path;
            };
            div.appendChild(img);
        }
        
        div.onclick = () => showImage(item.path, item.timestamp, isVideo, index);
        allTimeline.appendChild(div);
    });
    
    // Processed images timeline
    processedData.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = `timeline-item processed ${item.isBurst ? 'video' : ''}`;
        div.dataset.index = index;
        div.dataset.path = item.path;
        div.dataset.timestamp = item.timestamp;
        
        if (item.isBurst && !item.thumbnail) {
            div.style.width = '80px';
            div.style.height = '60px';
            div.style.backgroundColor = '#333';
            div.style.display = 'flex';
            div.style.alignItems = 'center';
            div.style.justifyContent = 'center';
        } else {
            const img = document.createElement('img');
            img.className = 'timeline-thumb featured';
            img.src = item.thumbnail ? `/thumbnails/${item.thumbnail}` : item.path;
            img.alt = item.path;
            img.onerror = function() {
                this.src = item.path;
            };
            div.appendChild(img);
        }
        
        div.onclick = () => showImage(item.path, item.timestamp, item.isBurst, -1, true, index);
        processedTimeline.appendChild(div);
    });
}

function showImage(path, timestamp, isVideo, allIndex, isProcessed = false, processedIndex = -1) {
    currentImage = { path, timestamp, isVideo, allIndex, isProcessed, processedIndex };
    currentZoom = 1;
    isZoomed = false;
    panX = 0;
    panY = 0;
    updateImageTransform();
    
    document.querySelectorAll('.timeline-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    if (allIndex >= 0) {
        const item = document.querySelector(`#all-timeline-content .timeline-item[data-index="${allIndex}"]`);
        if (item) item.classList.add('selected');
    }
    
    if (isProcessed && processedIndex >= 0) {
        const item = document.querySelector(`#processed-timeline-content .timeline-item[data-index="${processedIndex}"]`);
        if (item) item.classList.add('selected');
    }
    
    previewPlaceholder.style.display = 'none';
    
    if (isVideo) {
        previewImage.style.display = 'none';
        previewVideo.style.display = 'block';
        previewVideo.src = path;
        previewVideo.load();
    } else {
        previewVideo.style.display = 'none';
        previewImage.style.display = 'block';
        previewImage.src = path;
        updateImageTransform();
    }
    
    const date = new Date(timestamp * 1000);
    const timeStr = date.toLocaleString();
    infoPanel.textContent = `${path} | ${timeStr}`;
    infoPanel.classList.remove('hidden');
    
    if (allIndex >= 0) {
        requestAnimationFrame(() => {
            const item = document.querySelector(`#all-timeline-content .timeline-item[data-index="${allIndex}"]`);
            const scrollContainer = document.getElementById('all-timeline');
            if (item && scrollContainer) {
                const timelineContent = document.getElementById('all-timeline-content');
                if (timelineContent) {
                    const itemLeft = item.offsetLeft;
                    const itemWidth = item.offsetWidth;
                    const containerWidth = scrollContainer.clientWidth;
                    const currentScroll = scrollContainer.scrollLeft;
                    const itemCenter = itemLeft + (itemWidth / 2);
                    const visibleCenter = currentScroll + (containerWidth / 2);
                    const distance = itemCenter - visibleCenter;
                    if (Math.abs(distance) > 50) {
                        const targetScroll = currentScroll + distance;
                        scrollContainer.scrollTo({
                            left: Math.max(0, Math.min(targetScroll, scrollContainer.scrollWidth - containerWidth)),
                            behavior: 'smooth'
                        });
                    }
                }
            }
        });
    } else if (processedIndex >= 0) {
        requestAnimationFrame(() => {
            const item = document.querySelector(`#processed-timeline-content .timeline-item[data-index="${processedIndex}"]`);
            const scrollContainer = document.getElementById('processed-timeline');
            if (item && scrollContainer) {
                const timelineContent = document.getElementById('processed-timeline-content');
                if (timelineContent) {
                    const itemLeft = item.offsetLeft;
                    const itemWidth = item.offsetWidth;
                    const containerWidth = scrollContainer.clientWidth;
                    const currentScroll = scrollContainer.scrollLeft;
                    const itemCenter = itemLeft + (itemWidth / 2);
                    const visibleCenter = currentScroll + (containerWidth / 2);
                    const distance = itemCenter - visibleCenter;
                    if (Math.abs(distance) > 50) {
                        const targetScroll = currentScroll + distance;
                        scrollContainer.scrollTo({
                            left: Math.max(0, Math.min(targetScroll, scrollContainer.scrollWidth - containerWidth)),
                            behavior: 'smooth'
                        });
                    }
                }
            }
        });
    }
}

function updateImageTransform() {
    if (previewImage.style.display === 'none') return;
    const scale = currentZoom;
    const transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
    previewImage.style.transform = transform;
    if (currentZoom > 1) {
        previewImage.classList.add('zoomed');
        isZoomed = true;
    } else {
        previewImage.classList.remove('zoomed');
        isZoomed = false;
        panX = 0;
        panY = 0;
    }
}

function constrainPan() {
    if (currentZoom <= 1) {
        panX = 0;
        panY = 0;
        return;
    }
    const img = previewImage;
    if (!img.complete || img.naturalWidth === 0) {
        panX = 0;
        panY = 0;
        return;
    }
    const container = previewContainer;
    const containerRect = container.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;
    const imgAspect = img.naturalWidth / img.naturalHeight;
    let displayedWidth, displayedHeight;
    if (imgAspect > containerWidth / containerHeight) {
        displayedWidth = containerWidth * currentZoom;
        displayedHeight = displayedWidth / imgAspect;
    } else {
        displayedHeight = containerHeight * currentZoom;
        displayedWidth = displayedHeight * imgAspect;
    }
    const maxPanX = Math.max(0, (displayedWidth - containerWidth) / 2);
    const maxPanY = Math.max(0, (displayedHeight - containerHeight) / 2);
    panX = Math.max(-maxPanX, Math.min(maxPanX, panX));
    panY = Math.max(-maxPanY, Math.min(maxPanY, panY));
}

document.getElementById('zoom-in').onclick = () => {
    if (previewImage.style.display === 'none') return;
    const currentIndex = zoomLevels.indexOf(currentZoom);
    if (currentIndex < zoomLevels.length - 1) {
        currentZoom = zoomLevels[currentIndex + 1];
        constrainPan();
        updateImageTransform();
    }
};

document.getElementById('zoom-out').onclick = () => {
    if (previewImage.style.display === 'none') return;
    const currentIndex = zoomLevels.indexOf(currentZoom);
    if (currentIndex > 0) {
        currentZoom = zoomLevels[currentIndex - 1];
        constrainPan();
        updateImageTransform();
    }
};

document.getElementById('zoom-reset').onclick = () => {
    if (previewImage.style.display === 'none') return;
    currentZoom = 1;
    panX = 0;
    panY = 0;
    updateImageTransform();
};

previewImage.onclick = (e) => {
    if (hasDragged) {
        hasDragged = false;
        return;
    }
    if (currentZoom === 1) {
        currentZoom = 1.5;
    } else if (currentZoom === 1.5) {
        currentZoom = 2;
    } else {
        currentZoom = 1;
        panX = 0;
        panY = 0;
    }
    constrainPan();
    updateImageTransform();
};

previewImage.onmousedown = (e) => {
    if (currentZoom <= 1) return;
    isPanning = true;
    hasDragged = false;
    panStartX = e.clientX;
    panStartY = e.clientY;
    panStartPanX = panX;
    panStartPanY = panY;
    previewImage.classList.add('panning');
    e.preventDefault();
};

document.addEventListener('mousemove', (e) => {
    if (!isPanning) return;
    const deltaX = e.clientX - panStartX;
    const deltaY = e.clientY - panStartY;
    if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
        hasDragged = true;
    }
    panX = panStartPanX + deltaX;
    panY = panStartPanY + deltaY;
    constrainPan();
    updateImageTransform();
});

document.addEventListener('mouseup', () => {
    if (isPanning) {
        isPanning = false;
        previewImage.classList.remove('panning');
    }
});

document.addEventListener('keydown', (e) => {
    if (!currentImage) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
    }
    if (currentImage.allIndex >= 0) {
        if (e.key === 'ArrowLeft') {
            const prevIndex = Math.max(0, currentImage.allIndex - 1);
            const item = timelineData[prevIndex];
            if (item) {
                const isVideo = item.path.toLowerCase().endsWith('.mp4') || item.path.toLowerCase().endsWith('.mov');
                showImage(item.path, item.timestamp, isVideo, prevIndex);
            }
        } else if (e.key === 'ArrowRight') {
            const nextIndex = Math.min(timelineData.length - 1, currentImage.allIndex + 1);
            const item = timelineData[nextIndex];
            if (item) {
                const isVideo = item.path.toLowerCase().endsWith('.mp4') || item.path.toLowerCase().endsWith('.mov');
                showImage(item.path, item.timestamp, isVideo, nextIndex);
            }
        }
    } else if (currentImage.processedIndex >= 0) {
        if (e.key === 'ArrowLeft') {
            const prevIndex = Math.max(0, currentImage.processedIndex - 1);
            const item = processedData[prevIndex];
            if (item) {
                showImage(item.path, item.timestamp, item.isBurst, -1, true, prevIndex);
            }
        } else if (e.key === 'ArrowRight') {
            const nextIndex = Math.min(processedData.length - 1, currentImage.processedIndex + 1);
            const item = processedData[nextIndex];
            if (item) {
                showImage(item.path, item.timestamp, item.isBurst, -1, true, nextIndex);
            }
        }
    }
});

// Initialize when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTimelines);
} else {
    initTimelines();
}
