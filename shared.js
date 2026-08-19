// Predefined Default Users
const DEFAULT_USERS = [
    { id: 1, name: 'مدير النظام', username: 'admin', pass: '123456', role: 'ADMIN' },
    { id: 2, name: 'اندريا فرنسيس', username: 'andrea', pass: '123', role: 'STAFF' },
    { id: 3, name: 'محمود حجازى', username: 'hegazy', pass: '123', role: 'STAFF' },
    { id: 4, name: 'عبدالله اشرف', username: 'ashraf', pass: '123', role: 'STAFF' },
    { id: 5, name: 'رؤوف هانى', username: 'raouf', pass: '123', role: 'STAFF' },
    { id: 6, name: 'محمد سعيد', username: 'saeed', pass: '123', role: 'STAFF' },
    { id: 7, name: 'ابانوب مراد', username: 'abanoub', pass: '123', role: 'STAFF' },
    { id: 8, name: 'وحيد فؤاد', username: 'waheed', pass: '123', role: 'STAFF' }
];

const BRANCH_FLOORS = {
    'فرع الثورة': ['B3', 'B2', 'B1', 'LG', 'UG', 'FL1', 'FL2', 'FL3'],
    'فرع الحجاز': ['G', '1', '2'],
    'فرع الغردقة': ['G', '1', '2', '3']
};

let users = JSON.parse(localStorage.getItem('hospital_it_users_v1')) || DEFAULT_USERS;
let currentUser = JSON.parse(localStorage.getItem('hospital_it_session')) || null;
let tickets = JSON.parse(localStorage.getItem('hospital_it_tickets_v3')) || [];
let logs = JSON.parse(localStorage.getItem('hospital_it_logs')) || [];
let notifications = JSON.parse(localStorage.getItem('hospital_it_notifications')) || [];
let systemAuditLogs = JSON.parse(localStorage.getItem('hospital_it_system_audit_logs')) || [];

// Session Guard
const isLoginPage = window.location.pathname.endsWith('login.html');
if (!currentUser && !isLoginPage) {
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    if (currentUser && !isLoginPage) {
        initNavbarUI();
    }
});

function initNavbarUI() {
    const userDisplay = document.getElementById('currentUserNameDisplay');
    if (userDisplay) userDisplay.innerText = currentUser.name;

    const adminEls = document.querySelectorAll('.admin-only');
    adminEls.forEach(el => el.style.display = currentUser.role === 'ADMIN' ? 'inline-flex' : 'none');

    renderNotifications();
}

// Sound Effect
function playSuccessSound() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); 
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.2);
    } catch(e) {}
}

// Audit Logger
function logSystemActivity(action, details) {
    const now = new Date();
    const timeStr = now.toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const newAudit = {
        id: Date.now(),
        user: currentUser ? currentUser.name : 'النظام',
        role: currentUser ? (currentUser.role === 'ADMIN' ? 'مدير نظام' : 'مهندس IT') : 'النظام',
        action: action,
        details: details,
        time: timeStr
    };
    systemAuditLogs.unshift(newAudit);
    localStorage.setItem('hospital_it_system_audit_logs', JSON.stringify(systemAuditLogs));
}

// Notifications
function addNotification(targetUser, text) {
    const newNotif = {
        id: Date.now(),
        targetUser: targetUser,
        text: text,
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        read: false
    };
    notifications.unshift(newNotif);
    localStorage.setItem('hospital_it_notifications', JSON.stringify(notifications));
    renderNotifications();
}

function renderNotifications() {
    if (!currentUser) return;
    const container = document.getElementById('notifItemsContainer');
    const badge = document.getElementById('notifCount');
    if (!container || !badge) return;

    const userNotifs = notifications.filter(n => n.targetUser === currentUser.name || (currentUser.role === 'ADMIN' && n.targetUser === 'ADMIN'));
    badge.innerText = userNotifs.filter(n => !n.read).length;

    if (userNotifs.length === 0) {
        container.innerHTML = `<div style="padding:15px; text-align:center; color:#888; font-size:12px;">لا توجد إشعارات جديدة</div>`;
        return;
    }

    container.innerHTML = userNotifs.map(n => `
        <div class="notif-item ${!n.read ? 'unread' : ''}">
            <div>${n.text}</div>
            <span class="notif-time">${n.time}</span>
        </div>
    `).join('');
}

function toggleNotifDropdown(e) {
    e.stopPropagation();
    const dd = document.getElementById('notifDropdown');
    if (dd) {
        dd.classList.toggle('active');
        notifications.forEach(n => {
            if (n.targetUser === currentUser.name || (currentUser.role === 'ADMIN' && n.targetUser === 'ADMIN')) {
                n.read = true;
            }
        });
        localStorage.setItem('hospital_it_notifications', JSON.stringify(notifications));
        document.getElementById('notifCount').innerText = 0;
    }
}

function clearNotifications() {
    notifications = notifications.filter(n => n.targetUser !== currentUser.name && n.targetUser !== 'ADMIN');
    localStorage.setItem('hospital_it_notifications', JSON.stringify(notifications));
    renderNotifications();
}

window.onclick = function() {
    const dd = document.getElementById('notifDropdown');
    if (dd) dd.classList.remove('active');
};

function handleLogout() {
    if (currentUser) logSystemActivity('تسجيل خروج', 'قام بتسجيل الخروج من النظام');
    localStorage.removeItem('hospital_it_session');
    window.location.href = 'login.html';
}

function openModal(id) { document.getElementById(id)?.classList.add('active'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('active'); }