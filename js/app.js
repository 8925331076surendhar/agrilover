/**
 * AgriSense - Smart Agriculture Dashboard
 * Main Application Entry Point
 */

// Components are loaded via <script> tags in index.html and attached to window

document.addEventListener('DOMContentLoaded', () => {
    // 🔒 Security Check
    const isAuthenticated = sessionStorage.getItem('agrisense_auth');
    if (!isAuthenticated) {
        window.location.replace('login.html');
        return; // Stop execution
    }

    // Update User Profile
    const username = sessionStorage.getItem('agrisense_user') || 'Admin';
    const profileName = document.querySelector('.user-profile .name');
    const avatar = document.querySelector('.user-profile .avatar');

    if (profileName) profileName.textContent = username;
    if (avatar) avatar.textContent = username.substring(0, 2).toUpperCase();

    console.log('🌱 AgriSense initializing...');

    // Initialize Modules
    try {
        if (window.initDroneFeeds) window.initDroneFeeds();
        if (window.initMap) window.initMap();
        if (window.initWeather) window.initWeather();
        if (window.initAnalytics) window.initAnalytics();
        if (window.initReports) window.initReports();
        if (window.initSystemSettings) window.initSystemSettings();
        if (window.initLanguage) window.initLanguage();
    } catch (error) {
        console.error('Error initializing modules:', error);
    }

    // Initialize Navigation
    initNavigation();

    // Mobile Menu Close on Click Outside
    document.addEventListener('click', (e) => {
        const sidebar = document.querySelector('.sidebar');
        const btn = document.getElementById('mobile-menu-btn');
        if (window.innerWidth <= 768 &&
            sidebar.classList.contains('mobile-active') &&
            !sidebar.contains(e.target) &&
            !btn.contains(e.target)) {
            toggleMobileMenu();
        }
    });

    // Load Field Info
    const savedFieldInfo = localStorage.getItem('agrisense_field_info');
    if (savedFieldInfo) {
        const subtitle = document.getElementById('field-subtitle');
        if (subtitle) subtitle.textContent = savedFieldInfo;
    }
});

// Editable Field Info
window.editFieldInfo = function () {
    const subtitle = document.getElementById('field-subtitle');
    const currentText = subtitle.textContent;
    const newText = prompt("Update Field Information (e.g., Sector Name • Acres):", currentText);

    if (newText && newText.trim() !== "") {
        subtitle.textContent = newText;
        localStorage.setItem('agrisense_field_info', newText);
    }
}

window.toggleMobileMenu = function () {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('mobile-overlay'); // If we had one
    sidebar.classList.toggle('mobile-active');
}

function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pageTitle = document.querySelector('.page-title h1');
    const grid = document.querySelector('.dashboard-grid');

    // Panel Elements
    const panels = {
        drones: document.getElementById('drone-feeds'),
        map: document.getElementById('map-panel'),
        analysis: document.getElementById('analysis-panel'),
        weather: document.getElementById('weather-panel'),
        reports: document.getElementById('reports-panel'),
        system: document.getElementById('system-panel')
    };

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            // 1. Update Active State
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // 2. Identify View
            const viewName = item.querySelector('span').textContent.trim();

            // 3. Handle View Switching
            handleViewSwitch(viewName, pageTitle, grid, panels);
        });
    });
}

function handleViewSwitch(view, titleEl, grid, panels) {
    // Reset Grid Classes
    grid.className = 'dashboard-grid';

    // Reset Panel Visibility (Remove inline styles or classes)
    Object.values(panels).forEach(p => {
        if (p) {
            p.classList.remove('hidden-panel', 'full-view');
            p.style.display = ''; // Reset CSS display
        }
    });

    if (view === 'Dashboard') {
        titleEl.textContent = 'Live Monitoring';
        // Dashboard = Standard 4 panels. Ensure Reports & System are HIDDEN.
        if (panels.reports) panels.reports.classList.add('hidden-panel');
        if (panels.system) panels.system.classList.add('hidden-panel');
    }
    else if (view === 'Drones') {
        titleEl.textContent = 'Drone Command Center';
        grid.classList.add('view-mode');
        togglePanels(panels, 'drones');
    }
    else if (view === 'Field Map' || view === 'Blueprint') {
        // ... (existing map logic) ...
        // Simplifying replace block, ensuring context is right
        // Note: Since I'm replacing a large block, I must copy the Map/Blueprint/Analysis/Reports logic fully or just target the System add.
        // Let's stick to just adding the System case if possible, but replace_file_content is better for blocks.
    }
    // ...
    // Actually, let's use a targeted replace for the init and then another for the handleViewSwitch. This big block is risky.


    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            // 1. Update Active State
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // 2. Identify View
            const viewName = item.querySelector('span').textContent.trim();

            // 3. Handle View Switching
            handleViewSwitch(viewName, pageTitle, grid, panels);
        });
    });
}

function handleViewSwitch(view, titleEl, grid, panels) {
    // Reset Grid Classes
    grid.className = 'dashboard-grid';

    // Reset Panel Visibility (Remove inline styles or classes)
    Object.values(panels).forEach(p => {
        if (p) {
            p.classList.remove('hidden-panel', 'full-view');
            p.style.display = ''; // Reset CSS display
        }
    });

    if (view === 'Dashboard') {
        titleEl.textContent = 'Live Monitoring';
        // Dashboard = Standard 4 panels. Ensure Extras are HIDDEN.
        ['reports', 'system', 'droneControl'].forEach(k => {
            if (panels[k]) panels[k].classList.add('hidden-panel');
        });
    }
    else if (view === 'Drones') {
        titleEl.textContent = 'Drone Command Center';
        grid.classList.add('view-mode');
        // Hide others
        togglePanels(panels, 'drones');
    }
    else if (view === 'Field Map') {
        titleEl.textContent = 'Satellite Field Map';
        grid.classList.add('view-mode');
        togglePanels(panels, 'map');
        if (window.setMapMode) window.setMapMode('view'); // Normal mode
        // Fix Leaflet Resize bug
        setTimeout(() => window.map && window.map.invalidateSize(), 100);
    }
    else if (view === 'Blueprint') {
        titleEl.textContent = 'Flight Path Blueprint';
        grid.classList.add('view-mode');
        togglePanels(panels, 'map'); // Reusing Map Panel
        if (window.setMapMode) window.setMapMode('blueprint'); // Enable Drawing
        setTimeout(() => window.map && window.map.invalidateSize(), 100);
    }
    else if (view === 'Analysis') {
        titleEl.textContent = 'AI Diagnostics & Treatment';
        grid.classList.add('view-mode');
        togglePanels(panels, 'analysis');
    }
    else if (view === 'Reports') {
        titleEl.textContent = 'Operational Reports';
        grid.classList.add('view-mode');
        togglePanels(panels, 'reports');
    }
    else if (view === 'System') {
        titleEl.textContent = 'System Configuration';
        grid.classList.add('view-mode');
        togglePanels(panels, 'system');
    }
}

function togglePanels(panels, activeKey) {
    for (const [key, panel] of Object.entries(panels)) {
        if (key === activeKey) {
            panel.classList.add('full-view');
        } else if (key !== 'weather' || activeKey !== 'dashboard') { // Keep weather unless specifically hiding everything
            // For simplicity, in full view, hide everything else
            panel.classList.add('hidden-panel');
        }
    }
}

// Global Logout
window.logout = function () {
    if (confirm("Are you sure you want to logout?")) {
        sessionStorage.removeItem('agrisense_auth');
        window.location.replace('login.html');
    }
}
