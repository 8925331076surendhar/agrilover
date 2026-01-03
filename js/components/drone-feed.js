/**
 * Component: Drone Feed
 * Simulates 4 live drone camera feeds & supports IP Camera Connection for all
 */

window.initDroneFeeds = function () {
    const grid = document.getElementById('camera-grid');
    if (!grid) return;

    // Clear existing
    grid.innerHTML = '';

    // All slots are now 'hybrid' (connectable)
    const cameras = [
        { id: 'CAM-01', location: 'Drone/Mobile 1', status: 'standby' },
        { id: 'CAM-02', location: 'Section A (East)', status: 'standby' },
        { id: 'CAM-03', location: 'Section B (West)', status: 'standby' },
        { id: 'CAM-04', location: 'Section B (South)', status: 'standby' }
    ];

    cameras.forEach((cam, index) => {
        const feed = document.createElement('div');
        feed.className = 'cam-feed';
        feed.style.position = 'relative';
        feed.style.background = '#000';
        feed.id = `feed-box-${index}`;

        // Unique IDs for inputs
        const inputId = `ip-cam-url-${index}`;
        const imgId = `live-stream-img-${index}`;
        const uiId = `connect-ui-${index}`;

        // Base Overlay
        const overlayHtml = `
            <div class="cam-overlay">
                <div class="cam-header">
                    <span class="cam-id">${cam.id}</span>
                    <span class="rec-dot">● REC</span>
                </div>
                <div class="cam-info">
                    <span>${cam.location}</span>
                    <span class="cam-timer">00:00:00</span>
                </div>
            </div>
        `;

        // Connectable Interface for EVERY feed
        feed.innerHTML = overlayHtml + `
            <div id="${uiId}" class="connect-ui" style="position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:1rem; text-align:center; z-index:5;">
                <i class="fa-solid fa-mobile-screen" style="font-size:2rem; margin-bottom:0.5rem; color:var(--primary);"></i>
                <h3 style="font-size:1rem; margin-bottom:0.5rem;">Connect Device</h3>
                <!-- Pre-filled with User's Request (Generic IP) -->
                <input type="text" id="${inputId}" value="http://100.67.177.156:8080/video" style="width:100%; font-size:0.8rem; padding:6px; margin-bottom:0.5rem; border-radius:4px; border:1px solid var(--border); background:var(--bg-dark); color:white;">
                <button onclick="connectIpCam(${index})" style="background:var(--primary); color:white; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; font-size:0.8rem; font-weight:600;">Stream</button>
                <span style="font-size:0.65rem; color:#666; margin-top:0.25rem;">Same Wi-Fi Required</span>
            </div>
            
            <img id="${imgId}" style="width:100%; height:100%; object-fit:cover; display:none;" onerror="handleStreamError(${index})">
        `;

        grid.appendChild(feed);
    });

    // Start Clock Simulation
    setInterval(updateTimers, 1000);
}

// Global function to handle connection with Index
window.connectIpCam = function (index) {
    const urlInput = document.getElementById(`ip-cam-url-${index}`);
    const imgEl = document.getElementById(`live-stream-img-${index}`);
    const uiEl = document.getElementById(`connect-ui-${index}`);

    if (!urlInput.value) {
        alert("Please enter the IP URL!");
        return;
    }

    // Set source
    imgEl.src = urlInput.value;
    imgEl.style.display = 'block';

    // Hide UI
    uiEl.style.display = 'none';

    // Double-click to disconnect
    imgEl.parentElement.ondblclick = () => {
        imgEl.src = '';
        imgEl.style.display = 'none';
        uiEl.style.display = 'flex';
    };
}

window.handleStreamError = function (index) {
    const imgEl = document.getElementById(`live-stream-img-${index}`);
    const uiEl = document.getElementById(`connect-ui-${index}`);

    if (imgEl && uiEl) {
        imgEl.style.display = 'none';
        uiEl.style.display = 'flex';
        // Optional: Alert only once per session or show toast, alerting constantly is annoying
        console.error(`Stream ${index} failed.`);
    }
}

function updateTimers() {
    const now = new Date();
    const timeString = now.toLocaleTimeString();

    document.querySelectorAll('.cam-timer').forEach(el => {
        el.textContent = timeString;
    });
}
