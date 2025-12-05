document.addEventListener('DOMContentLoaded', () => {

    const imageGrid = document.querySelector('.image-grid');
    const specialVideosGrid = document.getElementById('special-videos-grid');
    let imagesData = [];
    let currentIndex = 0;
    const imagesPerLoad = 8; // Number of images to load at a time

    // Function to fetch images data
    async function fetchImages() {
        try {
            const response = await fetch('images.json');
            imagesData = await response.json();
            loadImages();
        } catch (error) {
            console.error('Error fetching images:', error);
        }
    }

    // Function to fetch special videos data
    async function fetchSpecialVideos() {
        try {
            const response = await fetch('special_videos.json');
            const specialVideosData = await response.json();
            loadSpecialVideos(specialVideosData);
        } catch (error) {
            console.error('Error fetching special videos:', error);
        }
    }

    // Function to load special videos into the DOM
    function loadSpecialVideos(videos) {
        const fragment = document.createDocumentFragment();
        videos.forEach(imageData => {
            const img = document.createElement('img');
            img.src = imageData["Public URL"];
            img.alt = imageData["Image Name"];
            img.loading = "lazy";
            img.dataset.imageUrl = imageData["Public URL"];
            img.dataset.imageName = imageData["Image Name"];
            img.addEventListener('click', () => {
                console.log('Special thumbnail clicked, storing data and redirecting:', imageData);
                sessionStorage.setItem('currentVideoData', JSON.stringify(imageData));
                window.location.href = 'player.html';
            });
            fragment.appendChild(img);
        });
        specialVideosGrid.appendChild(fragment);
    }

    // Function to load images into the DOM
    function loadImages() {
        const fragment = document.createDocumentFragment();
        const endIndex = Math.min(currentIndex + imagesPerLoad, imagesData.length);

        for (let i = currentIndex; i < endIndex; i++) {
            const imageData = imagesData[i];
            const img = document.createElement('img');
            img.src = imageData["Public URL"];
            img.alt = imageData["Image Name"];
            img.loading = "lazy"; // Native lazy loading
            img.dataset.imageUrl = imageData["Public URL"]; // Store image URL for later use
            img.dataset.imageName = imageData["Image Name"]; // Store image name for later use
            img.addEventListener('click', () => {
                console.log('Thumbnail clicked, storing data and redirecting:', imageData);
                sessionStorage.setItem('currentVideoData', JSON.stringify(imageData));
                window.location.href = 'player.html';
            });
            fragment.appendChild(img);
        }

        imageGrid.appendChild(fragment);
        currentIndex = endIndex;
    }



    // Initial fetch and load
    fetchImages();
    fetchSpecialVideos();

    // Intersection Observer for infinite scrolling
    const lastImageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && currentIndex < imagesData.length) {
                loadImages();
            }
        });
    }, {
        rootMargin: '0px'
    });

    // Observe the image grid for new images to attach the observer
    const config = { childList: true };
    const mutationObserver = new MutationObserver((mutationsList) => {
        for (const mutation of mutationsList) {
            if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                // If new images are added, re-observe the last one
                const lastImage = imageGrid.lastElementChild;
                if (lastImage) {
                    lastImageObserver.disconnect(); // Disconnect previous observer
                    lastImageObserver.observe(lastImage);
                }
            }
        }
    });

    mutationObserver.observe(imageGrid, config);

    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            const inputValue = searchInput.value.trim();
            const teraboxUrlRegex = /https:\/\/teraboxapp\.com\/s\/([a-zA-Z0-9_-]+)/;
            const match = inputValue.match(teraboxUrlRegex);

            if (match && match[1]) {
                const shareId = match[1];
                const imageData = {
                    "Image Name": shareId,
                    "Public URL": `https://teraboxapp.com/s/${shareId}` // Placeholder, actual video URL will be fetched in player.html
                };
                sessionStorage.setItem('currentVideoData', JSON.stringify(imageData));
                window.location.href = 'player.html';
            } else {
                // Handle regular search functionality here if needed
                console.log('Performing regular search for:', inputValue);
            }
        }
    });
});
