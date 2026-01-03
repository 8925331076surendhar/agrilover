/**
 * Component: System Settings
 * Handles Account Management and Upgrades
 */

window.initSystemSettings = function () {
    const container = document.getElementById('system-panel');
    if (!container) return;

    renderSystemUI(container);
}

function renderSystemUI(container) {
    container.innerHTML = `
        <div class="panel-header">
            <h2><i class="fa-solid fa-gears"></i> System Settings</h2>
        </div>
        
        <div class="settings-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; padding: 2rem;">
            
            <!-- 1. Account Management -->
            <div class="setting-card" style="background: rgba(30, 41, 59, 0.4); padding: 1.5rem; border-radius: 12px; border: 1px solid var(--border);">
                <h3 style="color:var(--primary); margin-bottom:1rem; border-bottom:1px solid var(--border); padding-bottom:0.5rem;">
                    <i class="fa-solid fa-user-shield"></i> Account Security
                </h3>
                
                <form id="reset-user-form" style="margin-bottom: 2rem;" onsubmit="handleUserReset(event)">
                    <h4 style="font-size:0.9rem; color:#cbd5e1; margin-bottom:0.5rem;">Reset Username</h4>
                    <div style="display:flex; gap:10px;">
                        <input type="text" id="new-username" placeholder="New Username" required 
                            style="flex:1; padding:8px; border-radius:4px; border:1px solid #475569; background:#0f172a; color:white;">
                        <button type="submit" style="background:#3b82f6; color:white; border:none; padding:0 15px; border-radius:4px; cursor:pointer;">Update</button>
                    </div>
                </form>

                <form id="reset-pass-form" onsubmit="handlePassReset(event)">
                    <h4 style="font-size:0.9rem; color:#cbd5e1; margin-bottom:0.5rem;">Reset Password</h4>
                    <div style="display:flex; flex-direction:column; gap:10px;">
                        <input type="password" id="new-password" placeholder="New Password" required 
                            style="padding:8px; border-radius:4px; border:1px solid #475569; background:#0f172a; color:white;">
                        <input type="password" id="confirm-password" placeholder="Confirm Password" required 
                            style="padding:8px; border-radius:4px; border:1px solid #475569; background:#0f172a; color:white;">
                        <button type="submit" style="background:var(--primary); color:white; border:none; padding:8px; border-radius:4px; cursor:pointer; font-weight:600;">Change Password</button>
                    </div>
                </form>
            </div>

            <!-- 2. System Upgrade -->
            <div class="setting-card" style="background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(15, 23, 42, 0.4) 100%); padding: 1.5rem; border-radius: 12px; border: 1px solid var(--primary);">
                <h3 style="color:#fbbf24; margin-bottom:1rem; border-bottom:1px solid var(--border); padding-bottom:0.5rem;">
                    <i class="fa-solid fa-crown"></i> System Upgrade
                </h3>
                
                <div style="text-align:center; padding:1rem 0;">
                    <div style="font-size:2.5rem; font-weight:700; color:white;">PRO</div>
                    <div style="color:#94a3b8; font-size:0.9rem; margin-bottom:1.5rem;">AgriSense Advanced</div>
                    
                    <ul style="text-align:left; color:#cbd5e1; font-size:0.9rem; margin-bottom:2rem; list-style:none;">
                        <li style="margin-bottom:8px;"><i class="fa-solid fa-check" style="color:var(--primary); margin-right:8px;"></i> Unlimited Drone feeds</li>
                        <li style="margin-bottom:8px;"><i class="fa-solid fa-check" style="color:var(--primary); margin-right:8px;"></i> 30-Day History Storage</li>
                        <li style="margin-bottom:8px;"><i class="fa-solid fa-check" style="color:var(--primary); margin-right:8px;"></i> SMS Alerts to Phone</li>
                    </ul>

                    <button onclick="alert('Upgrade request sent to Admin!')" style="width:100%; padding:12px; background:linear-gradient(to right, #fbbf24, #d97706); color:black; font-weight:bold; border:none; border-radius:6px; cursor:pointer; font-size:1rem;">
                        Upgrade Now
                    </button>
                </div>
            </div>
        </div>
    `;
}

window.handleUserReset = function (e) {
    e.preventDefault();
    const newUser = document.getElementById('new-username').value;
    if (newUser) {
        // In a real app, API call. Here, just alert.
        alert(`Username updated to: ${newUser}\nPlease login again with new credentials.`);
        window.location.replace('login.html');
    }
}

window.handlePassReset = function (e) {
    e.preventDefault();
    const p1 = document.getElementById('new-password').value;
    const p2 = document.getElementById('confirm-password').value;

    if (p1 !== p2) {
        alert("Passwords do not match!");
        return;
    }

    if (p1.length < 4) {
        alert("Password is too weak.");
        return;
    }

    alert("Password changed successfully!\nPlease login again.");
    window.location.replace('login.html');
}
