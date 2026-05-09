// ─── ATTENDANCE MODULE ─────────────────────────────────────────
function renderAttendance() {
  const classes = getUniqueClasses();
  const today = new Date().toISOString().slice(0,10);

  el('content-area').innerHTML = `
    <div class="section-header">
      <h2>${t('attendance')}</h2>
    </div>
    <div class="filters-bar">
      <select id="att-class-sel" onchange="loadAttendanceSheet()">
        ${classes.map((c,i)=>`<option value="${c}">${c}</option>`).join('')}
      </select>
      <input type="date" id="att-date" value="${today}" onchange="loadAttendanceSheet()">
      <button class="btn btn-primary" onclick="saveAttendanceSheet()">
        <i class="fa-solid fa-save"></i> ${currentLang==='fr'?'Enregistrer Présences':'Save Attendance'}
      </button>
      <button class="btn btn-secondary" onclick="exportAttendancePDF()">
        <i class="fa-solid fa-file-pdf"></i> PDF
      </button>
    </div>

    <div class="row-32">
      <div class="card">
        <div class="card-header">
          <div class="card-title" id="att-sheet-title">${currentLang==='fr'?'Feuille de Présence':'Attendance Sheet'}</div>
          <div style="display:flex;gap:10px;font-size:12px;align-items:center">
            <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--green-50);border:1px solid var(--green-400);margin-right:4px"></span>${t('present')}</span>
            <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--red-50);border:1px solid var(--red-400);margin-right:4px"></span>${t('absent')}</span>
            <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--amber-50);border:1px solid var(--amber-400);margin-right:4px"></span>${t('late')}</span>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>#</th><th>${t('student_name')}</th><th>${t('present')}</th><th>${t('absent')}</th><th>${t('late')}</th><th>${currentLang==='fr'?'Note':'Note'}</th></tr></thead>
            <tbody id="att-sheet-body"></tbody>
          </table>
        </div>
        <div id="att-summary-row" style="display:flex;gap:12px;margin-top:14px;padding-top:14px;border-top:1px solid var(--border)"></div>
      </div>

      <div>
        <div class="card" style="margin-bottom:14px">
          <div class="card-header"><div class="card-title">${currentLang==='fr'?'Calendrier du Mois':'Monthly Calendar'}</div></div>
          <div id="att-calendar-wrap"></div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">${currentLang==='fr'?'Résumé Mensuel':'Monthly Summary'}</div></div>
          <div id="att-monthly-summary"></div>
        </div>
      </div>
    </div>`;

  loadAttendanceSheet();
}

function loadAttendanceSheet() {
  const cls = val('att-class-sel') || el('att-class-sel')?.options[0]?.value;
  const date = val('att-date');
  if (!cls || !date) return;

  el('att-sheet-title').textContent = `${cls} — ${date}`;
  const students = getStudentsByClass(cls);
  const existing = getAttendance().filter(a => a.class === cls && a.date === date);

  const body = el('att-sheet-body');
  if (!body) return;

  body.innerHTML = students.map((s, i) => {
    const rec = existing.find(a => a.studentId === s.id);
    const stat = rec ? rec.status : 'present';
    return `<tr id="att-row-${s.id}">
      <td class="text-muted text-sm">${i+1}</td>
      <td><strong>${s.firstName} ${s.lastName}</strong></td>
      <td><input type="radio" name="att-${s.id}" value="present" ${stat==='present'?'checked':''} onchange="updateAttRow('${s.id}',this.closest('tr'))"></td>
      <td><input type="radio" name="att-${s.id}" value="absent" ${stat==='absent'?'checked':''} onchange="updateAttRow('${s.id}',this.closest('tr'))"></td>
      <td><input type="radio" name="att-${s.id}" value="late" ${stat==='late'?'checked':''} onchange="updateAttRow('${s.id}',this.closest('tr'))"></td>
      <td><input type="text" placeholder="${currentLang==='fr'?'Note optionnelle...':'Optional note...'}" style="font-size:12px;padding:4px 8px" id="note-${s.id}"></td>
    </tr>`;
  }).join('');

  updateAttSummary(students, existing);
  renderAttCalendar(cls);
  renderMonthlySummary(cls);
}

function updateAttRow(studentId, row) {
  // visual feedback - handled by radio
}

function updateAttSummary(students, existing) {
  const present = existing.filter(a => a.status === 'present').length;
  const absent = existing.filter(a => a.status === 'absent').length;
  const late = existing.filter(a => a.status === 'late').length;
  const total = students.length;

  setHTML('att-summary-row', `
    <div class="summary-box" style="background:var(--green-50);color:var(--green-800)">${currentLang==='fr'?'Présents':'Present'}: <strong>${present || total}</strong></div>
    <div class="summary-box" style="background:var(--red-50);color:var(--red-800)">${currentLang==='fr'?'Absents':'Absent'}: <strong>${absent}</strong></div>
    <div class="summary-box" style="background:var(--amber-50);color:var(--amber-800)">${currentLang==='fr'?'Retards':'Late'}: <strong>${late}</strong></div>
    <div class="summary-box" style="background:var(--blue-50);color:var(--blue-800)">${currentLang==='fr'?'Total':'Total'}: <strong>${total}</strong></div>
  `);
}

function saveAttendanceSheet() {
  const cls = el('att-class-sel')?.value;
  const date = el('att-date')?.value;
  if (!cls || !date) return;

  const students = getStudentsByClass(cls);
  let attendance = getAttendance().filter(a => !(a.class === cls && a.date === date));

  students.forEach(s => {
    const checked = document.querySelector(`input[name="att-${s.id}"]:checked`);
    const status = checked ? checked.value : 'present';
    attendance.push({ id: uid(), studentId: s.id, class: cls, date, status });
  });

  saveAttendance(attendance);
  showToast(t('saved'), 'success');
  renderAttCalendar(cls);
  renderMonthlySummary(cls);
}

function renderAttCalendar(cls) {
  const wrap = el('att-calendar-wrap');
  if (!wrap) return;

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const dayLabels = currentLang === 'fr'
    ? ['Dim','Lun','Mar','Mer','Jeu','Ven','Sam']
    : ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  const attendance = getAttendance().filter(a => a.class === cls);

  let html = `<div class="att-calendar-grid" style="margin-bottom:4px">`;
  dayLabels.forEach(d => { html += `<div class="att-cal-header">${d}</div>`; });

  for (let i = 0; i < firstDay; i++) html += `<div class="att-cal-day att-empty"></div>`;

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const recs = attendance.filter(a => a.date === dateStr);
    const dow = new Date(year, month, d).getDay();
    let cls2 = 'att-empty';
    if (dow === 0 || dow === 6) cls2 = 'att-holiday';
    else if (recs.length > 0) {
      const absent = recs.filter(r => r.status === 'absent').length;
      const late = recs.filter(r => r.status === 'late').length;
      cls2 = absent > 2 ? 'att-absent' : late > 0 ? 'att-late' : 'att-present';
    }
    html += `<div class="att-cal-day ${cls2}" title="${dateStr}">${d}</div>`;
  }
  html += `</div>`;
  wrap.innerHTML = html;
}

function renderMonthlySummary(cls) {
  const wrap = el('att-monthly-summary');
  if (!wrap) return;

  const students = getStudentsByClass(cls);
  const attendance = getAttendance().filter(a => a.class === cls);
  const total = attendance.length;
  const present = attendance.filter(a => a.status === 'present').length;
  const absent = attendance.filter(a => a.status === 'absent').length;
  const late = attendance.filter(a => a.status === 'late').length;
  const rate = total > 0 ? Math.round((present / total) * 100) : 0;

  // Chronic absentees
  const absentCounts = {};
  attendance.filter(a => a.status === 'absent').forEach(a => {
    absentCounts[a.studentId] = (absentCounts[a.studentId] || 0) + 1;
  });
  const chronic = Object.entries(absentCounts).filter(([,v]) => v >= 3).length;

  wrap.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">
      <div style="text-align:center;padding:10px;background:var(--green-50);border-radius:8px">
        <div style="font-size:22px;font-weight:700;color:var(--green-800)">${rate}%</div>
        <div style="font-size:11px;color:var(--green-800)">${currentLang==='fr'?'Taux Présence':'Attendance Rate'}</div>
      </div>
      <div style="text-align:center;padding:10px;background:var(--red-50);border-radius:8px">
        <div style="font-size:22px;font-weight:700;color:var(--red-800)">${chronic}</div>
        <div style="font-size:11px;color:var(--red-800)">${currentLang==='fr'?'Absences Chroniques':'Chronic Absences'}</div>
      </div>
    </div>
    <div class="bar-wrap">
      <div class="bar-label-row"><span>${t('present')}</span><span>${present}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${total?Math.round(present/total*100):0}%;background:var(--green-400)"></div></div>
    </div>
    <div class="bar-wrap">
      <div class="bar-label-row"><span>${t('absent')}</span><span>${absent}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${total?Math.round(absent/total*100):0}%;background:var(--red-400)"></div></div>
    </div>
    <div class="bar-wrap">
      <div class="bar-label-row"><span>${t('late')}</span><span>${late}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${total?Math.round(late/total*100):0}%;background:var(--amber-400)"></div></div>
    </div>`;
}

function exportAttendancePDF() {
  const cls = el('att-class-sel')?.value;
  const date = el('att-date')?.value;
  generateAttendancePDF(cls, date);
}
