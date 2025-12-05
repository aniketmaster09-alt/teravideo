document.addEventListener('DOMContentLoaded', async () => {
    const videoPlayer = document.getElementById('video-player');
    const videoTitle = document.getElementById('video-title');
    const videoDescription = document.getElementById('video-description');
    const suggestedVideosGrid = document.getElementById('suggested-videos-grid');

    // Retrieve video data from sessionStorage
    const storedVideoData = sessionStorage.getItem('currentVideoData');
    if (!storedVideoData) {
        console.error('No video data found in sessionStorage.');
        // Optionally redirect back to index.html or show an error message
        return;
    }
    const imageData = JSON.parse(storedVideoData);

    // Extract image name without extension
    const imageName = imageData["Image Name"]?.split('.')[0] || 'default';
    const apiUrl = `https://stream.teraboxstream.workers.dev/api/?share_id=${imageName}`;

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (data && data.streamingUrls && data.streamingUrls["360p"]) {
            const video360pUrl = data.streamingUrls["360p"];
            const finalVideoUrl = `https://stream.teraboxstream.workers.dev/playlist?url=${video360pUrl}`;

            if (Hls.isSupported()) {
                const hls = new Hls();
                hls.loadSource(finalVideoUrl);
                hls.attachMedia(videoPlayer);
                hls.on(Hls.Events.MANIFEST_PARSED, function() {
                    // Initialize Plyr
                    const player = new Plyr(videoPlayer, {
                        controls: [
                            'play-large', 'play', 'progress', 'current-time', 'mute', 'volume', 'captions', 'settings', 'pip', 'airplay', 'fullscreen'
                        ],
                        settings: ['quality', 'speed', 'loop']
                    });
                    
                    // Attempt to play
                    var playPromise = videoPlayer.play();
                    if (playPromise !== undefined) {
                        playPromise.catch(error => {
                            console.log("Autoplay prevented. Muting and retrying.");
                            videoPlayer.muted = true;
                            videoPlayer.play();
                        });
                    }
                });
            } else if (videoPlayer.canPlayType('application/vnd.apple.mpegurl')) {
                videoPlayer.src = finalVideoUrl;
                // Initialize Plyr for Safari
                const player = new Plyr(videoPlayer, {
                    controls: [
                        'play-large', 'play', 'progress', 'current-time', 'mute', 'volume', 'captions', 'settings', 'pip', 'airplay', 'fullscreen'
                    ]
                });
                videoPlayer.addEventListener('loadedmetadata', function() {
                    var playPromise = videoPlayer.play();
                    if (playPromise !== undefined) {
                        playPromise.catch(error => {
                            console.log("Autoplay prevented. Muting and retrying.");
                            videoPlayer.muted = true;
                            videoPlayer.play();
                        });
                    }
                });
            } else {
                console.error('This browser does not support HLS');
                videoPlayer.src = `https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1`; // Fallback
            }
        } else {
            console.error('Video URL not found in API response:', data);
            videoPlayer.src = `https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1`; // Fallback placeholder
        }
    } catch (error) {
        console.error('Error fetching video URL:', error);
        videoPlayer.src = `https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1`; // Fallback placeholder
    }

    videoTitle.textContent = imageData["Image Name"] || 'Video Title';
    videoDescription.textContent = 'This is a placeholder description for the video. In a real application, this would come from your data source.';

    // Fetch all images data for suggested videos
    let allImagesData = [];
    try {
        const response = await fetch('images.json');
        allImagesData = await response.json();
    } catch (error) {
        console.error('Error fetching all images for suggested videos:', error);
    }

    // Clear previous suggested videos
    suggestedVideosGrid.innerHTML = '';

    // Populate suggested videos (excluding the current video)
    const shuffledImages = allImagesData.sort(() => 0.5 - Math.random());
    const suggested = shuffledImages.filter(item => item["Public URL"] !== imageData["Public URL"]).slice(0, 8); // Get 8 random suggested videos

    suggested.forEach(suggestedImage => {
        // Create container for image and title
        const container = document.createElement('div');
        container.className = 'suggested-video-item';
        
        const img = document.createElement('img');
        img.src = suggestedImage["Public URL"];
        img.alt = suggestedImage["Image Name"];
        img.loading = "lazy";
        
        const title = document.createElement('div');
        title.className = 'suggested-video-title';
        title.textContent = suggestedImage["Image Name"];

        container.appendChild(img);
        container.appendChild(title);
        
        container.addEventListener('click', () => {
            // Store new video data and reload the player page
            sessionStorage.setItem('currentVideoData', JSON.stringify(suggestedImage));
            window.location.reload();
        });
        suggestedVideosGrid.appendChild(container);
    });
});
