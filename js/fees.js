// ─── FEES MODULE ───────────────────────────────────────────────
function renderFees() {
  const students = getStudents();
  const total = students.length;
  const paid = students.filter(s => s.feesStatus === 'paid').length;
  const partial = students.filter(s => s.feesStatus === 'partial').length;
  const unpaid = students.filter(s => s.feesStatus === 'unpaid').length;
  const totalCollected = students.reduce((a,s) => a + (s.feesPaid||0), 0);
  const totalDue = students.reduce((a,s) => a + (s.feesDue||0), 0);
  const outstanding = students.reduce((a,s) => a + ((s.feesDue||0) - (s.feesPaid||0)), 0);

  el('content-area').innerHTML = `
    <div class="section-header">
      <h2>${t('fees')}</h2>
      <button class="btn btn-primary" onclick="exportFeesPDF()"><i class="fa-solid fa-file-pdf"></i> ${t('export_pdf')}</button>
    </div>

    <div class="metrics-grid" style="grid-template-columns:repeat(3,1fr)">
      <div class="metric-card">
        <div class="metric-value" style="color:var(--green-800)">${fmtFCFA(totalCollected)}</div>
        <div class="metric-label">${currentLang==='fr'?'Total Collecté':'Total Collected'}</div>
        <div class="metric-change metric-up">${Math.round(totalCollected/totalDue*100)}% ${currentLang==='fr'?'de l\'objectif':'of target'}</div>
      </div>
      <div class="metric-card">
        <div class="metric-value" style="color:var(--amber-800)">${partial} ${currentLang==='fr'?'élèves':'students'}</div>
        <div class="metric-label">${currentLang==='fr'?'Paiements Partiels':'Partial Payments'}</div>
        <div class="metric-change" style="color:var(--amber-400)">${currentLang==='fr'?'Solde en attente':'Balance pending'}</div>
      </div>
      <div class="metric-card">
        <div class="metric-value" style="color:var(--red-800)">${fmtFCFA(outstanding)}</div>
        <div class="metric-label">${currentLang==='fr'?'Montant Impayé':'Outstanding Amount'}</div>
        <div class="metric-change metric-down">${unpaid} ${currentLang==='fr'?'élèves — action requise':'students — action needed'}</div>
      </div>
    </div>

    <div class="tab-bar">
      <div class="tab active" id="fee-tab-record" onclick="switchFeeTab('record')">${currentLang==='fr'?'Enregistrer Paiement':'Record Payment'}</div>
      <div class="tab" id="fee-tab-list" onclick="switchFeeTab('list')">${currentLang==='fr'?'Liste des Frais':'Fee Status List'}</div>
      <div class="tab" id="fee-tab-unpaid" onclick="switchFeeTab('unpaid')">${currentLang==='fr'?'Impayés ('+unpaid+')':'Unpaid ('+unpaid+')'}</div>
    </div>
    <div id="fee-tab-content"></div>`;

  switchFeeTab('record');
}

function switchFeeTab(tab) {
  document.querySelectorAll('[id^="fee-tab-"]').forEach(t => t.classList.remove('active'));
  el('fee-tab-'+tab)?.classList.add('active');
  if (tab === 'record') renderFeeRecord();
  else if (tab === 'list') renderFeeList();
  else renderFeeUnpaid();
}

function renderFeeRecord() {
  setHTML('fee-tab-content', `
    <div class="row-2">
      <div class="card">
        <div class="card-title" style="margin-bottom:16px">${currentLang==='fr'?'Enregistrer un Paiement':'Record a Payment'}</div>
        <div class="form-group"><label class="form-label">${t('student_name')} <span class="required">*</span></label>
          <input type="text" id="fp-student-search" placeholder="${t('search')}" oninput="searchFeeStudent()" list="fp-student-list">
          <datalist id="fp-student-list">
            ${getStudents().map(s=>`<option value="${s.firstName} ${s.lastName} (${s.class})" data-id="${s.id}">`).join('')}
          </datalist>
        </div>
        <div id="fp-student-info" style="margin-bottom:12px"></div>
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label">${currentLang==='fr'?'Type de Frais':'Payment Type'}</label>
            <select id="fp-type">
              <option>${currentLang==='fr'?'Frais de Scolarité':'School Fees'}</option>
              <option>${currentLang==='fr'?'Frais d\'Examen':'Exam Fees'}</option>
              <option>${currentLang==='fr'?'Uniforme':'Uniform'}</option>
              <option>${currentLang==='fr'?'Livres':'Books'}</option>
              <option>${currentLang==='fr'?'Activités':'Activities'}</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">${t('amount')} <span class="required">*</span></label>
            <input type="number" id="fp-amount" placeholder="45000">
          </div>
          <div class="form-group"><label class="form-label">${currentLang==='fr'?'Mode de Paiement':'Payment Method'}</label>
            <select id="fp-method">
              <option>Cash</option>
              <option>Mobile Money (MTN)</option>
              <option>Mobile Money (Orange)</option>
              <option>${currentLang==='fr'?'Virement Bancaire':'Bank Transfer'}</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">${t('date')} <span class="required">*</span></label>
            <input type="date" id="fp-date" value="${new Date().toISOString().slice(0,10)}">
          </div>
          <div class="form-group" style="grid-column:1/-1"><label class="form-label">${currentLang==='fr'?'Note':'Note'}</label>
            <input type="text" id="fp-note" placeholder="${currentLang==='fr'?'Commentaire optionnel...':'Optional note...'}">
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn-secondary" onclick="renderFeeRecord()">Reset</button>
          <button class="btn btn-primary" onclick="recordFeePayment()"><i class="fa-solid fa-receipt"></i> ${currentLang==='fr'?'Enregistrer & Reçu':'Record & Print Receipt'}</button>
        </div>
      </div>
      <div class="card">
        <div class="card-title" style="margin-bottom:14px">${currentLang==='fr'?'Paiements Récents':'Recent Payments'}</div>
        <div id="fp-recent-list">
          ${getFeePayments().slice(-8).reverse().map(p => `
            <div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--border)">
              <div>
                <div style="font-size:13px;font-weight:600">${p.studentName||'—'}</div>
                <div class="text-sm text-muted">${p.type} · ${p.date} · ${p.method}</div>
              </div>
              <div style="font-size:14px;font-weight:700;color:var(--green-800)">${fmtFCFA(p.amount)}</div>
            </div>`).join('') || `<div class="empty-state"><i class="fa-solid fa-receipt"></i><p>${currentLang==='fr'?'Aucun paiement enregistré':'No payments recorded'}</p></div>`}
        </div>
      </div>
    </div>`);
}

let fpSelectedStudentId = null;
function searchFeeStudent() {
  const q = el('fp-student-search')?.value.toLowerCase();
  const students = getStudents();
  const s = students.find(s => `${s.firstName} ${s.lastName}`.toLowerCase().includes(q));
  if (s) {
    fpSelectedStudentId = s.id;
    setHTML('fp-student-info', `<div style="background:var(--green-50);border-radius:8px;padding:10px;font-size:12px">
      <strong>${s.firstName} ${s.lastName}</strong> · ${s.class} · ${s.matric}<br>
      ${currentLang==='fr'?'Dû':'Due'}: <strong>${fmtFCFA(s.feesDue)}</strong> &nbsp;|&nbsp;
      ${currentLang==='fr'?'Payé':'Paid'}: <strong>${fmtFCFA(s.feesPaid)}</strong> &nbsp;|&nbsp;
      ${currentLang==='fr'?'Solde':'Balance'}: <strong style="color:var(--red-800)">${fmtFCFA(s.feesDue - s.feesPaid)}</strong>
    </div>`);
  } else {
    fpSelectedStudentId = null;
    setHTML('fp-student-info', '');
  }
}

function recordFeePayment() {
  const amount = parseInt(val('fp-amount'));
  const date = val('fp-date');
  if (!fpSelectedStudentId || !amount || !date) { showToast(t('error_required'), 'error'); return; }

  const students = getStudents();
  const s = students.find(s => s.id === fpSelectedStudentId);
  if (!s) return;

  // Update student fees
  const newPaid = Math.min(s.feesDue, (s.feesPaid || 0) + amount);
  const newStatus = newPaid >= s.feesDue ? 'paid' : newPaid > 0 ? 'partial' : 'unpaid';
  const updated = students.map(x => x.id === fpSelectedStudentId ? {...x, feesPaid: newPaid, feesStatus: newStatus} : x);
  saveStudents(updated);

  // Save payment record
  const payments = getFeePayments();
  payments.push({ id: uid(), studentId: fpSelectedStudentId, studentName: `${s.firstName} ${s.lastName}`, class: s.class, amount, type: val('fp-type'), method: val('fp-method'), date, note: val('fp-note') });
  saveFeePayments(payments);

  updateBadges();
  showToast(currentLang==='fr'?'Paiement enregistré!':'Payment recorded!', 'success');
  renderFees();
}

function renderFeeList() {
  const students = getStudents();
  setHTML('fee-tab-content', `
    <div class="card">
      <div class="filters-bar" style="margin-bottom:16px">
        <input type="text" placeholder="${t('search')}" style="max-width:240px" oninput="filterFeeList(this.value)">
        <select onchange="filterFeeStatus(this.value)">
          <option value="">${t('all_status')}</option>
          <option value="paid">${t('paid')}</option>
          <option value="partial">${t('partial')}</option>
          <option value="unpaid">${t('unpaid')}</option>
        </select>
      </div>
      <div class="table-wrap">
        <table class="data-table" id="fee-list-table">
          <thead><tr><th>${t('student_name')}</th><th>${t('class')}</th><th>${currentLang==='fr'?'Dû':'Due'}</th><th>${currentLang==='fr'?'Payé':'Paid'}</th><th>${currentLang==='fr'?'Solde':'Balance'}</th><th>${t('status')}</th></tr></thead>
          <tbody id="fee-list-body">
            ${students.map(s => `<tr>
              <td><strong>${s.firstName} ${s.lastName}</strong></td>
              <td>${s.class}</td>
              <td>${fmtFCFA(s.feesDue)}</td>
              <td>${fmtFCFA(s.feesPaid)}</td>
              <td style="color:${(s.feesDue-s.feesPaid)>0?'var(--red-800)':'var(--green-800)'}">${fmtFCFA(s.feesDue - s.feesPaid)}</td>
              <td>${feesBadge(s)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`);
}

function renderFeeUnpaid() {
  const unpaid = getStudents().filter(s => s.feesStatus !== 'paid');
  setHTML('fee-tab-content', `
    <div class="card">
      <div class="card-header">
        <div class="card-title">${currentLang==='fr'?'Élèves avec Frais Impayés/Partiels':'Students with Unpaid / Partial Fees'}</div>
        <button class="btn btn-secondary btn-sm" onclick="draftSMSReminder()"><i class="fa-solid fa-message"></i> ${currentLang==='fr'?'SMS Rappel':'Draft SMS'}</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>${t('student_name')}</th><th>${t('class')}</th><th>${t('guardian')}</th><th>${t('phone')}</th><th>${currentLang==='fr'?'Solde':'Balance'}</th><th>${t('status')}</th><th></th></tr></thead>
          <tbody>
            ${unpaid.map(s => `<tr>
              <td><strong>${s.firstName} ${s.lastName}</strong></td>
              <td>${s.class}</td>
              <td>${s.guardianName}</td>
              <td>${s.guardianPhone}</td>
              <td style="color:var(--red-800);font-weight:600">${fmtFCFA(s.feesDue - s.feesPaid)}</td>
              <td>${feesBadge(s)}</td>
              <td><button class="btn btn-secondary btn-sm" onclick="navigate('fees')"><i class="fa-solid fa-coins"></i></button></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`);
}

function draftSMSReminder() {
  openModal(currentLang==='fr'?'Modèle SMS Rappel':'SMS Reminder Template',
    `<div class="form-group"><label class="form-label">${currentLang==='fr'?'Message':'Message'}</label>
    <textarea rows="5" style="width:100%;resize:vertical">Cher Parent/Tuteur, nous vous rappelons que les frais scolaires de votre enfant pour l'année 2024-2025 ne sont pas encore réglés. Merci de bien vouloir vous acquitter de votre solde au secrétariat au plus tôt. Cordialement, Direction.</textarea>
    </div>
    <p class="text-sm text-muted">Ce message sera envoyé aux ${getStudents().filter(s=>s.feesStatus!=='paid').length} parents concernés.</p>`);
}

function exportFeesPDF() { generateFeesPDF(); }
function filterFeeList(q) {}
function filterFeeStatus(s) {}

// ─── STAFF PAYMENTS MODULE ─────────────────────────────────────
function renderStaff() {
  const staff = [...getTeachers().map(t => ({...t, role: t.subjects?.join(', ') || 'Teacher', isTeacher: true})),
                 ...getStaff()];

  const totalNet = staff.reduce((a,s) => a + (s.salary||0) + (s.allowances||0) - (s.deductions||0), 0);
  const month = currentLang==='fr' ? 'Janvier 2025' : 'January 2025';

  el('content-area').innerHTML = `
    <div class="section-header">
      <h2>${t('staff')} — ${month}</h2>
      <div style="display:flex;gap:10px">
        <button class="btn btn-secondary" onclick="addStaffMember()"><i class="fa-solid fa-plus"></i> ${currentLang==='fr'?'Ajouter':'Add Staff'}</button>
        <button class="btn btn-primary" onclick="generatePayrollPDF()"><i class="fa-solid fa-file-pdf"></i> ${currentLang==='fr'?'Export Paie PDF':'Payroll PDF'}</button>
      </div>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr>
            <th>${currentLang==='fr'?'Personnel':'Staff Member'}</th>
            <th>${currentLang==='fr'?'Rôle/Matière':'Role'}</th>
            <th>${t('salary')}</th>
            <th>${t('allowances')}</th>
            <th>${t('deductions')}</th>
            <th>${t('net_pay')}</th>
            <th>${t('status')}</th>
            <th></th>
          </tr></thead>
          <tbody>
            ${staff.map(s => {
              const net = (s.salary||0) + (s.allowances||0) - (s.deductions||0);
              const stat = s.status === 'paid' ? 'paid' : s.status === 'leave' ? 'leave' : 'pending';
              return `<tr>
                <td><strong>${s.firstName} ${s.lastName}</strong></td>
                <td>${s.role||s.subjects?.join(', ')||'—'}</td>
                <td>${fmtFCFA(s.salary)}</td>
                <td>${fmtFCFA(s.allowances||0)}</td>
                <td>${fmtFCFA(s.deductions||0)}</td>
                <td style="font-weight:700">${fmtFCFA(net)}</td>
                <td>${statusBadge(stat)}</td>
                <td>
                  <button class="btn btn-secondary btn-sm btn-icon" onclick="markStaffPaid('${s.id}','${s.isTeacher?'teacher':'staff'}')">
                    <i class="fa-solid fa-check"></i>
                  </button>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:14px;padding-top:14px;border-top:1px solid var(--border);gap:20px;align-items:center">
        <span class="text-muted">${currentLang==='fr'?'Total Masse Salariale':'Total Payroll'}:</span>
        <span style="font-size:18px;font-weight:700;color:var(--text-primary)">${fmtFCFA(totalNet)}</span>
      </div>
    </div>`;
}

function markStaffPaid(id, type) {
  if (type === 'teacher') {
    const teachers = getTeachers().map(t => t.id===id ? {...t, status:'paid'} : t);
    saveTeachers(teachers);
  } else {
    const staff = getStaff().map(s => s.id===id ? {...s, status:'paid'} : s);
    saveStaff(staff);
  }
  showToast(currentLang==='fr'?'Marqué comme payé':'Marked as paid', 'success');
  renderStaff();
}

function addStaffMember() {
  openModal(currentLang==='fr'?'Ajouter Personnel':'Add Staff Member', `
    <div class="form-grid-2">
      <div class="form-group"><label class="form-label">${currentLang==='fr'?'Prénom':'First Name'} *</label><input type="text" id="ns-fn"></div>
      <div class="form-group"><label class="form-label">${currentLang==='fr'?'Nom':'Last Name'} *</label><input type="text" id="ns-ln"></div>
      <div class="form-group"><label class="form-label">Rôle</label><input type="text" id="ns-role" placeholder="Accountant, Security..."></div>
      <div class="form-group"><label class="form-label">Salaire (FCFA)</label><input type="number" id="ns-salary" value="120000"></div>
      <div class="form-group"><label class="form-label">Indemnités (FCFA)</label><input type="number" id="ns-allow" value="0"></div>
      <div class="form-group"><label class="form-label">Retenues (FCFA)</label><input type="number" id="ns-deduct" value="0"></div>
    </div>`, () => {
    const fn = val('ns-fn'), ln = val('ns-ln');
    if (!fn || !ln) { showToast(t('error_required'),'error'); return; }
    const staff = getStaff();
    staff.push({ id:uid(), firstName:fn, lastName:ln, role:val('ns-role'), salary:parseInt(val('ns-salary'))||0, allowances:parseInt(val('ns-allow'))||0, deductions:parseInt(val('ns-deduct'))||0, status:'pending' });
    saveStaff(staff);
    closeModal();
    showToast(t('saved'),'success');
    renderStaff();
  });
}

function generatePayrollPDF() { generateStaffPayrollPDF(); }

// ─── TEACHERS MODULE ───────────────────────────────────────────
function renderTeachers() {
  const teachers = getTeachers();
  const classes = getUniqueClasses();

  el('content-area').innerHTML = `
    <div class="section-header">
      <h2>${t('teachers')}</h2>
      <button class="btn btn-primary" onclick="showAddTeacherForm()"><i class="fa-solid fa-plus"></i> ${currentLang==='fr'?'Ajouter Enseignant':'Add Teacher'}</button>
    </div>
    <div class="row-32">
      <div class="card">
        <div class="card-header">
          <div class="card-title">${currentLang==='fr'?`Personnel Enseignant (${teachers.length})`:`Teaching Staff (${teachers.length})`}</div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>
              <th>${currentLang==='fr'?'Enseignant':'Teacher'}</th>
              <th>${currentLang==='fr'?'Matières':'Subjects'}</th>
              <th>${currentLang==='fr'?'Classes':'Classes'}</th>
              <th>${currentLang==='fr'?'H/Sem':'Hrs/Wk'}</th>
              <th>${t('status')}</th>
              <th></th>
            </tr></thead>
            <tbody>
              ${teachers.map(t => `<tr>
                <td>
                  <div style="display:flex;align-items:center;gap:8px">
                    <div class="stu-avatar" style="background:var(--teal-50);color:var(--teal-800)">${initials(t.firstName,t.lastName)}</div>
                    <div>
                      <strong>${t.firstName} ${t.lastName}</strong><br>
                      <span class="text-sm text-muted">${t.phone||''}</span>
                    </div>
                  </div>
                </td>
                <td>${(t.subjects||[]).join(', ')}</td>
                <td class="text-sm">${(t.classes||[]).join(', ')}</td>
                <td>${t.hoursPerWeek||0}h</td>
                <td>${statusBadge(t.status)}</td>
                <td>
                  <div style="display:flex;gap:5px">
                    <button class="btn btn-secondary btn-sm btn-icon" onclick="editTeacher('${t.id}')"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-danger btn-sm btn-icon" onclick="deleteTeacher('${t.id}')"><i class="fa-solid fa-trash"></i></button>
                  </div>
                </td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title" style="margin-bottom:16px" id="teacher-form-title">${currentLang==='fr'?'Ajouter un Enseignant':'Add Teacher'}</div>
        <div id="teacher-form-body">
          <div class="empty-state"><i class="fa-solid fa-chalkboard-user"></i><p>${currentLang==='fr'?'Cliquez "Ajouter" pour créer un enseignant':'Click "Add Teacher" to get started'}</p></div>
        </div>
      </div>
    </div>`;
}

function showAddTeacherForm(teacher=null) {
  const t = teacher || {};
  const classOpts = getUniqueClasses();
  setHTML('teacher-form-title', teacher ? (currentLang==='fr'?'Modifier Enseignant':'Edit Teacher') : (currentLang==='fr'?'Ajouter Enseignant':'Add Teacher'));
  setHTML('teacher-form-body', `
    <div class="form-group"><label class="form-label">${currentLang==='fr'?'Prénom':'First Name'} *</label><input type="text" id="tf-fn" value="${t.firstName||''}"></div>
    <div class="form-group"><label class="form-label">${currentLang==='fr'?'Nom':'Last Name'} *</label><input type="text" id="tf-ln" value="${t.lastName||''}"></div>
    <div class="form-group"><label class="form-label">${currentLang==='fr'?'Matières':'Subjects'}</label><input type="text" id="tf-subjects" value="${(t.subjects||[]).join(', ')}" placeholder="Mathematics, French..."></div>
    <div class="form-group"><label class="form-label">${currentLang==='fr'?'Classes Assignées':'Assigned Classes'}</label><input type="text" id="tf-classes" value="${(t.classes||[]).join(', ')}" placeholder="6ème-A, CM2-B..."></div>
    <div class="form-group"><label class="form-label">${t('phone')}</label><input type="tel" id="tf-phone" value="${t.phone||''}"></div>
    <div class="form-group"><label class="form-label">${currentLang==='fr'?'H/Semaine':'Hours/Week'}</label><input type="number" id="tf-hours" value="${t.hoursPerWeek||20}"></div>
    <div class="form-group"><label class="form-label">${currentLang==='fr'?'Salaire (FCFA)':'Salary (FCFA)'}</label><input type="number" id="tf-salary" value="${t.salary||165000}"></div>
    <div class="form-group"><label class="form-label">${t('status')}</label>
      <select id="tf-status">
        <option value="active" ${t.status==='active'?'selected':''}>${tr('active')}</option>
        <option value="leave" ${t.status==='leave'?'selected':''}>On Leave</option>
        <option value="inactive" ${t.status==='inactive'?'selected':''}>${tr('inactive')}</option>
      </select>
    </div>
    <div class="form-actions">
      <button class="btn btn-secondary" onclick="renderTeachers()">${tr('cancel')}</button>
      <button class="btn btn-primary" onclick="saveTeacher('${t.id||''}')"><i class="fa-solid fa-save"></i> ${tr('save')}</button>
    </div>`);
}

function tr(k) { return t(k); } // alias to avoid shadowing

function editTeacher(id) {
  const teacher = getTeachers().find(t => t.id === id);
  if (teacher) showAddTeacherForm(teacher);
}

function saveTeacher(existingId) {
  const fn = val('tf-fn'), ln = val('tf-ln');
  if (!fn || !ln) { showToast(t('error_required'), 'error'); return; }
  let teachers = getTeachers();
  const data = {
    firstName: fn, lastName: ln, phone: val('tf-phone'),
    subjects: val('tf-subjects').split(',').map(s=>s.trim()).filter(Boolean),
    classes: val('tf-classes').split(',').map(s=>s.trim()).filter(Boolean),
    hoursPerWeek: parseInt(val('tf-hours'))||0,
    salary: parseInt(val('tf-salary'))||0,
    status: val('tf-status'), allowances: 20000, deductions: 12000,
    evaluation: 'B'
  };
  if (existingId) {
    teachers = teachers.map(t => t.id === existingId ? {...t, ...data} : t);
  } else {
    teachers.push({ id: uid(), ...data });
  }
  saveTeachers(teachers);
  showToast(t('saved'), 'success');
  renderTeachers();
}

function deleteTeacher(id) {
  confirmDelete(t('confirm_delete'), () => {
    saveTeachers(getTeachers().filter(t => t.id !== id));
    showToast(t('deleted'));
    renderTeachers();
  });
}

// ─── MONTHLY REPORTS MODULE ────────────────────────────────────
function renderReports() {
  const students = getStudents();
  const total = students.length;
  const attRate = classAttendanceRate();
  const grades = getGrades();
  const avgGrade = grades.length ? (grades.reduce((a,b)=>a+b.score,0)/grades.length).toFixed(1) : '—';
  const paid = students.filter(s=>s.feesStatus==='paid').length;
  const feePct = total ? Math.round(paid/total*100) : 0;

  el('content-area').innerHTML = `
    <div class="section-header">
      <h2>${t('reports')}</h2>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon" style="background:var(--blue-50)"><i class="fa-solid fa-users" style="color:var(--blue-800)"></i></div>
        <div class="metric-value">${total}</div>
        <div class="metric-label">${t('total_students')}</div>
      </div>
      <div class="metric-card">
        <div class="metric-icon" style="background:var(--green-50)"><i class="fa-solid fa-calendar-check" style="color:var(--green-800)"></i></div>
        <div class="metric-value">${attRate}%</div>
        <div class="metric-label">${t('avg_attendance')}</div>
      </div>
      <div class="metric-card">
        <div class="metric-icon" style="background:var(--amber-50)"><i class="fa-solid fa-chart-bar" style="color:var(--amber-800)"></i></div>
        <div class="metric-value">${avgGrade}/20</div>
        <div class="metric-label">${currentLang==='fr'?'Moy. Générale':'Avg Grade'}</div>
      </div>
      <div class="metric-card">
        <div class="metric-icon" style="background:var(--teal-50)"><i class="fa-solid fa-coins" style="color:var(--teal-800)"></i></div>
        <div class="metric-value">${feePct}%</div>
        <div class="metric-label">${t('fees_collected')}</div>
      </div>
    </div>

    <div class="row-2">
      <div class="card">
        <div class="card-header"><div class="card-title">${currentLang==='fr'?'Générer Rapport Mensuel':'Generate Monthly Report'}</div></div>
        <div class="form-group">
          <label class="form-label">${currentLang==='fr'?'Mois':'Month'}</label>
          <select id="rep-month">
            <option value="2025-01">${currentLang==='fr'?'Janvier 2025':'January 2025'}</option>
            <option value="2024-12">${currentLang==='fr'?'Décembre 2024':'December 2024'}</option>
            <option value="2024-11">${currentLang==='fr'?'Novembre 2024':'November 2024'}</option>
            <option value="2024-10">${currentLang==='fr'?'Octobre 2024':'October 2024'}</option>
          </select>
        </div>
        <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin:12px 0 8px">${currentLang==='fr'?'Sections à Inclure':'Sections to Include'}</div>
        ${[
          ['rep-s1', currentLang==='fr'?'Résumé des Inscriptions':'Enrollment Summary'],
          ['rep-s2', currentLang==='fr'?'Analyse des Présences':'Attendance Analysis'],
          ['rep-s3', currentLang==='fr'?'Performance Académique':'Academic Performance'],
          ['rep-s4', currentLang==='fr'?'Bulletins Scolaires (tous)':'Student Report Cards (all)'],
          ['rep-s5', currentLang==='fr'?'État des Frais Scolaires':'Fees Collection Status'],
          ['rep-s6', currentLang==='fr'?'Résumé Paie du Personnel':'Staff & Payroll Summary'],
          ['rep-s7', currentLang==='fr'?'Évaluations des Enseignants':'Teacher Evaluation Results'],
          ['rep-s8', currentLang==='fr'?'Journal de Discipline':'Discipline Log']
        ].map(([id,lbl]) => `
          <label style="display:flex;align-items:center;gap:10px;font-size:13px;cursor:pointer;margin-bottom:8px">
            <input type="checkbox" id="${id}" checked> ${lbl}
          </label>`).join('')}
        <div class="form-actions">
          <button class="btn btn-primary w-full" onclick="generateMonthlyReport()">
            <i class="fa-solid fa-file-chart-column"></i> ${currentLang==='fr'?'Générer & Télécharger PDF':'Generate & Download PDF'}
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">${currentLang==='fr'?'Archives des Rapports':'Reports Archive'}</div></div>
        ${[
          ['December 2024','Jan 3, 2025','48'],
          ['November 2024','Dec 2, 2024','45'],
          ['October 2024','Nov 1, 2024','42'],
          ['September 2024','Oct 3, 2024','38']
        ].map(([month,gen,pages]) => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
            <div>
              <div style="font-weight:600;font-size:13px">${month}</div>
              <div class="text-sm text-muted">${currentLang==='fr'?'Généré le':'Generated'} ${gen} · ${pages} ${currentLang==='fr'?'pages':'pages'}</div>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="generateMonthlyReport()"><i class="fa-solid fa-download"></i> PDF</button>
          </div>`).join('')}
      </div>
    </div>`;
}

function generateMonthlyReport() { generateFullReportPDF(); }
