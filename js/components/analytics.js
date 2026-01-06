/**
 * Component: AI Analysis
 * Displays real-time disease detection results from drone feeds and Gemini AI
 */

window.initAnalytics = function () {
    const container = document.getElementById('analysis-content');
    if (!container) return;

    // 1. Render Enhanced UI (Upload + List)
    renderUploadUI(container);

    // 2. Start Background Simulation (kept for "live feel")
    // DISABLED: User prefers only real data from camera/upload
    /*
    setInterval(() => {
        if (Math.random() > 0.85) {
            addMockAlert();
        }
    }, 8000);
    */
}

function renderUploadUI(container) {
    const uploadHtml = `
        <div class="upload-section" style="margin-bottom: 1rem; padding: 1.5rem; background: rgba(16, 185, 129, 0.05); border: 1px dashed var(--primary); border-radius: var(--radius-sm); text-align: center; transition: all 0.2s;">
            <input type="file" id="imageInput" accept="image/*" style="display: none;">
            <label for="imageInput" style="cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; width: 100%;">
                <i class="fa-solid fa-cloud-arrow-up" style="font-size: 2rem; color: var(--primary);"></i>
                <span style="font-weight: 600; color: var(--text-primary);">Analyze Capture</span>
                <span style="font-size: 0.8rem; color: var(--text-secondary);">Upload crop/pest image for AI diagnosis</span>
            </label>
            <div id="uploadStatus" style="font-size: 0.85rem; margin-top: 1rem; font-weight: 500; display: none;"></div>
        </div>
        <div id="alerts-list"></div>
    `;
    container.innerHTML = uploadHtml;

    const input = document.getElementById('imageInput');
    input.addEventListener('change', (e) => {
        if (e.target.files[0]) window.analyzeUploadedImage(e.target.files[0]);
    });
}

// Public function to allow calling from Webcam/Drone Feed
window.analyzeUploadedImage = async function (file) {
    const statusEl = document.getElementById('uploadStatus');
    if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending to Gemini 1.5 Flash...';
        statusEl.style.color = 'var(--warning)';
    }

    try {
        if (!window.GeminiService) throw new Error("Gemini Service not loaded. Check config/network.");

        // Call our new Service
        const result = await window.GeminiService.analyzeImage(file);

        // Map API result to UI format
        const alertData = {
            name: result.name || result.type,
            severity: result.severity || "Unknown",
            problem: result.problem || "Issue undetected",
            solution: result.solution || result.treatment || "Consult expert",
            confidence: result.confidence, // Pass confidence score
            color: getSeverityColor(result.severity, result.type)
        };

        // Add to UI as "Real" alert
        const list = document.getElementById('alerts-list');
        if (list) addAlert(list, alertData, true);

        if (statusEl) {
            statusEl.innerHTML = '<i class="fa-solid fa-check"></i> Analysis Complete';
            statusEl.style.color = 'var(--success)';
            setTimeout(() => { statusEl.style.display = 'none'; }, 3000);
        }

    } catch (error) {
        console.error("Analysis Error:", error);
        if (statusEl) {
            statusEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> ${error.message}`;
            statusEl.style.color = 'var(--danger)';
        }
        // Re-throw so the caller (drone feed) can handle auto-scan stop
        throw error;
    }
}

function getSeverityColor(severity, type) {
    if (type === 'Healthy') return 'success';
    if (severity === 'High') return 'danger';
    if (severity === 'Medium') return 'warning';
    return 'success'; // Low or None
}

// Background Mock Data
function addMockAlert() {
    const list = document.getElementById('alerts-list');
    if (!list) return;

    const diseases = [
        {
            name: "Leaf Blight",
            severity: "High",
            color: "danger",
            problem: "Fungal infection detected on leaves",
            solution: "Apply Fungicide A and improve ventilation"
        },
        {
            name: "Yellow Rust",
            severity: "Medium",
            color: "warning",
            problem: "Yellow streaks appearing on leaf surface",
            solution: "Monitor moisture levels and apply rust inhibitor"
        },
        {
            name: "Aphid Attack",
            severity: "Low",
            color: "success",
            problem: "Small pests visible under leaves",
            solution: "Use Organic Spray or release ladybugs"
        },
        {
            name: "Powdery Mildew",
            severity: "High",
            color: "danger",
            problem: "White powdery spots spreading rapidly",
            solution: "Remove infected leaves immediately and spray sulfur"
        }
    ];
    const randomDisease = diseases[Math.floor(Math.random() * diseases.length)];
    addAlert(list, randomDisease, false);
}

// Universal Alert Renderer
function addAlert(containerList, data, isReal) {
    const time = new Date().toLocaleTimeString();

    // Distinct styling for Real User Uploads vs Mock stream
    const borderStyle = isReal ? 'border-left: 4px solid #34d399; background: rgba(52, 211, 153, 0.05);' : '';
    const badge = isReal ? '<span style="background:var(--primary); color:#fff; font-size:0.6rem; padding:2px 6px; border-radius:4px; margin-left:auto; letter-spacing:0.5px;">GEMINI AI</span>' : '';

    // Confidence Display (only if real and available)
    const confidenceHtml = (isReal && data.confidence)
        ? `<div style="font-size:0.7rem; color:var(--text-secondary); margin-bottom:4px;">Confidence: <strong style="color:var(--text-primary);">${data.confidence}%</strong></div>`
        : '';

    const alertHtml = `
        <div class="alert-card fade-in" style="${borderStyle}">
            <div class="alert-header">
                <span class="disease-name ${data.color}">
                    <i class="fa-solid ${getDataIcon(data.name)}"></i> ${data.name}
                </span>
                ${badge}
                <span class="alert-time" style="margin-left: ${isReal ? '0.5rem' : 'auto'}">${time}</span>
            </div>
            <div class="alert-body">
                ${confidenceHtml}
                <div class="severity-meter">
                    <span class="label">Severity</span>
                    <div class="progress-bar">
                        <div class="fill ${data.color}" style="width: ${getSeverityWidth(data.severity)}"></div>
                    </div>
                </div>
                
                <!-- New Problem/Solution Layout -->
                <div style="margin-top:0.5rem; font-size:0.8rem; color:#ccc;">
                    <div style="margin-bottom:4px;"><strong style="color:#f87171;">Problem:</strong> ${data.problem}</div>
                    <div><strong style="color:#4ade80;">Solution:</strong> ${data.solution}</div>
                </div>
            </div>
        </div>
    `;

    containerList.insertAdjacentHTML('afterbegin', alertHtml);

    // Limit list length
    if (containerList.children.length > 5) {
        containerList.lastElementChild.remove();
    }
}

function getSeverityWidth(sev) {
    if (sev === 'High') return '90%';
    if (sev === 'Medium') return '60%';
    return '30%';
}

function getDataIcon(name) {
    name = name.toLowerCase();
    if (name.includes('animal') || name.includes('cow') || name.includes('boar') || name.includes('pig')) return 'fa-cow';
    if (name.includes('insect') || name.includes('locust') || name.includes('aphid') || name.includes('worm')) return 'fa-bug';
    if (name.includes('healthy')) return 'fa-leaf';
    return 'fa-circle-exclamation';
}
