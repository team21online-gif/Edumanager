// ─── APP CONTROLLER ────────────────────────────────────────────
window.currentSection = 'dashboard';

const SECTION_TITLES = {
  dashboard: () => t('dashboard'), students: () => t('students'),
  attendance: () => t('attendance'), evaluations: () => t('evaluations'),
  reportcards: () => t('reportcards'), fees: () => t('fees'),
  staff: () => t('staff'), teachers: () => t('teachers'), reports: () => t('reports')
};

const SECTION_RENDERERS = {
  dashboard: renderDashboard, students: renderStudents,
  attendance: renderAttendance, evaluations: renderEvaluations,
  reportcards: renderReportCards, fees: renderFees,
  staff: renderStaff, teachers: renderTeachers, reports: renderReports
};

// ─── LOGIN / LOGOUT ────────────────────────────────────────────
function doLogin() {
  const school = document.getElementById('login-school').value.trim();
  const user = document.getElementById('login-user').value.trim();
  const pass = document.getElementById('login-pass').value.trim();
  if (!school || !user || !pass) { showToast('Please fill all fields', 'error'); return; }
  if (pass !== 'admin123' && pass.length < 4) { showToast('Invalid credentials', 'error'); return; }

  DB.set('schoolName', school);
  DB.set('adminName', user === 'admin' ? 'Alice Mba' : user);
  seedData();

  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  initApp();
}

function doLogout() {
  document.getElementById('app').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
}

// ─── INIT ──────────────────────────────────────────────────────
function initApp() {
  const schoolName = DB.get('schoolName') || 'My School';
  const adminName = DB.get('adminName') || 'Administrator';

  document.getElementById('school-name-sidebar').textContent = schoolName;
  document.getElementById('admin-name').textContent = adminName;
  document.getElementById('admin-avatar').textContent = adminName.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();

  // Nav click handlers
  document.querySelectorAll('.nav-item[data-section]').forEach(el => {
    el.addEventListener('click', () => navigate(el.dataset.section));
  });

  applyTranslations();
  updateBadges();
  buildNotifications();
  navigate('dashboard');
}

function navigate(section) {
  window.currentSection = section;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navEl = document.querySelector(`.nav-item[data-section="${section}"]`);
  if (navEl) navEl.classList.add('active');
  document.getElementById('page-title').textContent = (SECTION_TITLES[section] || (() => section))();
  const renderer = SECTION_RENDERERS[section];
  if (renderer) renderer();
}

function renderSection(section) { navigate(section); }

// ─── BADGES ────────────────────────────────────────────────────
function updateBadges() {
  const students = getStudents();
  document.getElementById('badge-students').textContent = students.length;
  const unpaid = students.filter(s => s.feesStatus !== 'paid').length;
  const feeBadge = document.getElementById('badge-fees');
  feeBadge.textContent = unpaid;
  feeBadge.style.display = unpaid > 0 ? '' : 'none';
}

// ─── NOTIFICATIONS ──────────────────────────────────────────────
function buildNotifications() {
  const students = getStudents();
  const unpaid = students.filter(s => s.feesStatus === 'unpaid').length;
  const partial = students.filter(s => s.feesStatus === 'partial').length;

  const notifs = [
    { icon:'fa-triangle-exclamation', color:'red', msg:`${unpaid} students have unpaid fees`, time:'Today, 8:00 AM' },
    { icon:'fa-file-circle-check', color:'green', msg:'Monthly report cards are ready to generate', time:'Today, 7:00 AM' },
    partial > 0 ? { icon:'fa-coins', color:'amber', msg:`${partial} students have partial fee payments`, time:'Yesterday' } : null,
    { icon:'fa-user-plus', color:'blue', msg:'New registrations pending review', time:'Jan 13' }
  ].filter(Boolean);

  const list = document.getElementById('notif-list');
  list.innerHTML = notifs.map(n => `
    <div class="notif-item">
      <div class="notif-icon" style="background:var(--${n.color}-50)">
        <i class="fa-solid ${n.icon}" style="color:var(--${n.color}-400);font-size:13px"></i>
      </div>
      <div>
        <div style="font-size:12px;color:var(--text-primary)">${n.msg}</div>
        <div style="font-size:11px;color:var(--text-tertiary);margin-top:2px">${n.time}</div>
      </div>
    </div>`).join('');

  document.getElementById('notif-dot').style.display = notifs.length ? '' : 'none';
}

function toggleNotifs() {
  document.getElementById('notif-panel').classList.toggle('hidden');
}
function clearNotifs() {
  document.getElementById('notif-list').innerHTML = '<div style="padding:16px;text-align:center;font-size:13px;color:var(--text-secondary)">No notifications</div>';
  document.getElementById('notif-dot').style.display = 'none';
  document.getElementById('notif-panel').classList.add('hidden');
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// Close sidebar on outside click (mobile)
document.addEventListener('click', e => {
  const sidebar = document.getElementById('sidebar');
  const toggle = document.querySelector('.menu-toggle');
  if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && e.target !== toggle) {
    sidebar.classList.remove('open');
  }
  if (!document.getElementById('notif-panel').contains(e.target) && !document.querySelector('.notif-btn').contains(e.target)) {
    document.getElementById('notif-panel').classList.add('hidden');
  }
});

// ─── TOAST ─────────────────────────────────────────────────────
function showToast(msg, type='success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

// ─── MODAL ─────────────────────────────────────────────────────
function openModal(title, bodyHTML, onSave) {
  let overlay = document.getElementById('modal-overlay');
  if (!overlay) { overlay = document.createElement('div'); overlay.id='modal-overlay'; overlay.className='modal-overlay'; document.body.appendChild(overlay); }
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">${title}</div>
        <button class="modal-close" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="modal-body">${bodyHTML}</div>
      ${onSave ? `<div class="form-actions"><button class="btn btn-secondary" onclick="closeModal()">${t('cancel')}</button><button class="btn btn-primary" onclick="modalSave()">${t('save')}</button></div>` : ''}
    </div>`;
  overlay.classList.remove('hidden');
  window._modalSave = onSave;
}
function closeModal() { const o = document.getElementById('modal-overlay'); if(o) o.classList.add('hidden'); }
function modalSave() { if(window._modalSave) window._modalSave(); }

// ─── HELPERS ───────────────────────────────────────────────────
function confirmDelete(msg, onYes) {
  if (confirm(msg || t('confirm_delete'))) onYes();
}

function el(id) { return document.getElementById(id); }
function val(id) { const e = el(id); return e ? e.value.trim() : ''; }
function setHTML(id, html) { const e = el(id); if(e) e.innerHTML = html; }

function avatarColors(name) {
  const colors = [
    ['var(--blue-50)','var(--blue-800)'],['var(--teal-50)','var(--teal-800)'],
    ['var(--purple-50)','var(--purple-800)'],['var(--coral-50)','var(--coral-800)'],
    ['var(--amber-50)','var(--amber-800)'],['var(--green-50)','var(--green-800)']
  ];
  const i = (name||'').split('').reduce((a,c) => a+c.charCodeAt(0), 0) % colors.length;
  return colors[i];
}

function initials(firstName, lastName) {
  return ((firstName||'')[0]||'') + ((lastName||'')[0]||'');
}

function statusBadge(status) {
  const map = { active:'badge-green', paid:'badge-green', pending:'badge-amber', partial:'badge-amber', transfer:'badge-blue', unpaid:'badge-red', inactive:'badge-red', leave:'badge-amber' };
  const labelMap = { active:t('active'), paid:t('paid'), pending:t('pending'), partial:t('partial'), transfer:t('transfer'), unpaid:t('unpaid'), inactive:t('inactive'), leave:'On Leave' };
  return `<span class="badge ${map[status]||'badge-blue'}">${labelMap[status]||status}</span>`;
}

function feesBadge(s) { return statusBadge(s.feesStatus); }

function paginateArray(arr, page, perPage=15) {
  const start = (page-1)*perPage;
  return { items: arr.slice(start, start+perPage), total: arr.length, pages: Math.ceil(arr.length/perPage) };
}

function renderPagination(containerId, page, pages, onChange) {
  if (pages <= 1) { setHTML(containerId,''); return; }
  let html = `<div style="display:flex;gap:6px;justify-content:center;margin-top:16px;align-items:center">`;
  html += `<button class="btn btn-secondary btn-sm" ${page<=1?'disabled':''} onclick="(${onChange})(${page-1})">‹ Prev</button>`;
  for (let p=1; p<=pages; p++) {
    html += `<button class="btn btn-sm ${p===page?'btn-primary':'btn-secondary'}" onclick="(${onChange})(${p})">${p}</button>`;
  }
  html += `<button class="btn btn-secondary btn-sm" ${page>=pages?'disabled':''} onclick="(${onChange})(${page+1})">Next ›</button>`;
  html += `</div>`;
  setHTML(containerId, html);
}

// ─── AUTO-INIT ON LOAD ─────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  applyTranslations();
  // auto-login if already seeded
  if (DB.get('seeded')) {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    initApp();
  }
});
