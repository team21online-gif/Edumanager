// ─── STUDENTS MODULE ───────────────────────────────────────────
let stuPage = 1;
let stuFilter = { search: '', class: '', status: '' };

function renderStudents() {
  el('content-area').innerHTML = `
    <div class="section-header">
      <h2>${t('students')}</h2>
      <button class="btn btn-primary" onclick="showRegisterForm()">
        <i class="fa-solid fa-user-plus"></i> ${currentLang==='fr'?'Inscrire un Élève':'Register Student'}
      </button>
    </div>
    <div class="tab-bar">
      <div class="tab active" id="tab-roster-btn" onclick="switchStudentTab('roster')">
        <i class="fa-solid fa-list"></i> ${currentLang==='fr'?'Liste des Élèves':'Student Roster'}
      </div>
      <div class="tab" id="tab-register-btn" onclick="switchStudentTab('register')">
        <i class="fa-solid fa-user-plus"></i> ${currentLang==='fr'?'Nouvelle Inscription':'New Registration'}
      </div>
    </div>
    <div id="student-tab-content"></div>`;

  switchStudentTab('roster');
}

function switchStudentTab(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  const btn = el('tab-'+tab+'-btn');
  if (btn) btn.classList.add('active');
  if (tab === 'roster') renderRoster();
  else renderRegisterForm();
}

function renderRoster() {
  const classes = getUniqueClasses();
  setHTML('student-tab-content', `
    <div class="filters-bar">
      <div class="input-with-icon" style="flex:1;min-width:200px">
        <i class="fa-solid fa-search"></i>
        <input type="text" placeholder="${t('search')}" id="stu-search" value="${stuFilter.search}" oninput="stuFilter.search=this.value;stuPage=1;renderRoster()">
      </div>
      <select id="stu-class" onchange="stuFilter.class=this.value;stuPage=1;renderRoster()">
        <option value="">${t('all_classes')}</option>
        ${classes.map(c=>`<option value="${c}" ${stuFilter.class===c?'selected':''}>${c}</option>`).join('')}
      </select>
      <select id="stu-status" onchange="stuFilter.status=this.value;stuPage=1;renderRoster()">
        <option value="">${t('all_status')}</option>
        <option value="active" ${stuFilter.status==='active'?'selected':''}>${t('active')}</option>
        <option value="pending" ${stuFilter.status==='pending'?'selected':''}>${t('pending')}</option>
        <option value="transfer" ${stuFilter.status==='transfer'?'selected':''}>${t('transfer')}</option>
        <option value="inactive" ${stuFilter.status==='inactive'?'selected':''}>${t('inactive')}</option>
      </select>
      <button class="btn btn-secondary" onclick="exportStudentsCSV()"><i class="fa-solid fa-download"></i> CSV</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="data-table" id="stu-table">
          <thead><tr>
            <th>${t('student_name')}</th><th>Matricule</th><th>${t('class')}</th>
            <th>${currentLang==='fr'?'Âge':'Age'}</th><th>${t('guardian')}</th>
            <th>${currentLang==='fr'?'Frais':'Fees'}</th><th>${t('status')}</th><th></th>
          </tr></thead>
          <tbody id="stu-tbody"></tbody>
        </table>
      </div>
      <div id="stu-pagination"></div>
    </div>`);

  let list = getStudents();
  if (stuFilter.search) {
    const q = stuFilter.search.toLowerCase();
    list = list.filter(s => `${s.firstName} ${s.lastName}`.toLowerCase().includes(q) || s.matric.toLowerCase().includes(q) || (s.class||'').toLowerCase().includes(q));
  }
  if (stuFilter.class) list = list.filter(s => s.class === stuFilter.class);
  if (stuFilter.status) list = list.filter(s => s.status === stuFilter.status);

  const { items, pages } = paginateArray(list, stuPage, 15);
  const colors = ['var(--blue-50)','var(--teal-50)','var(--green-50)','var(--purple-50)','var(--amber-50)'];
  const textColors = ['var(--blue-800)','var(--teal-800)','var(--green-800)','var(--purple-800)','var(--amber-800)'];

  setHTML('stu-tbody', items.length ? items.map((s,i) => {
    const ci = i % 5;
    const age = new Date().getFullYear() - new Date(s.dob).getFullYear();
    return `<tr>
      <td>
        <div style="display:flex;align-items:center;gap:9px">
          <div class="stu-avatar" style="background:${colors[ci]};color:${textColors[ci]}">${initials(s.firstName,s.lastName)}</div>
          <div><strong>${s.firstName} ${s.lastName}</strong><br><span class="text-sm text-muted">${s.address||''}</span></div>
        </div>
      </td>
      <td><span class="text-sm text-muted">${s.matric}</span></td>
      <td>${s.class}</td>
      <td>${age}</td>
      <td>${s.guardianName}<br><span class="text-sm text-muted">${s.guardianPhone}</span></td>
      <td>${feesBadge(s)}</td>
      <td>${statusBadge(s.status)}</td>
      <td>
        <div style="display:flex;gap:5px">
          <button class="btn btn-secondary btn-sm btn-icon" title="Edit" onclick="editStudent('${s.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-danger btn-sm btn-icon" title="Delete" onclick="deleteStudent('${s.id}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>`;
  }).join('') : `<tr><td colspan="8"><div class="empty-state"><i class="fa-solid fa-users-slash"></i><p>${currentLang==='fr'?'Aucun élève trouvé':'No students found'}</p></div></td></tr>`);

  renderPagination('stu-pagination', stuPage, pages, 'p=>{stuPage=p;renderRoster()}');
}

function renderRegisterForm(student=null) {
  const classes = ['CP-A','CP-B','CE1-A','CE1-B','CE2-A','CE2-B','CM1-A','CM1-B','CM2-A','CM2-B',
    '6ème-A','6ème-B','5ème-A','5ème-B','4ème-A','4ème-B','3ème-A','3ème-B',
    'Seconde-A','Première-A','Terminale-A'];
  const s = student || {};

  setHTML('student-tab-content', `
    <div class="card">
      <div class="card-header">
        <div class="card-title">${student ? (currentLang==='fr'?'Modifier Élève':'Edit Student') : (currentLang==='fr'?'Nouvelle Inscription':'New Student Registration')}</div>
      </div>
      <form onsubmit="saveStudent(event,'${s.id||''}')">
        <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin-bottom:10px">${currentLang==='fr'?'Informations Personnelles':'Personal Information'}</div>
        <div class="form-grid-3">
          <div class="form-group"><label class="form-label">${currentLang==='fr'?'Prénom':'First Name'} <span class="required">*</span></label><input type="text" id="f-firstName" value="${s.firstName||''}" required></div>
          <div class="form-group"><label class="form-label">${currentLang==='fr'?'Nom':'Last Name'} <span class="required">*</span></label><input type="text" id="f-lastName" value="${s.lastName||''}" required></div>
          <div class="form-group"><label class="form-label">${currentLang==='fr'?'Date de Naissance':'Date of Birth'} <span class="required">*</span></label><input type="date" id="f-dob" value="${s.dob||''}" required></div>
          <div class="form-group"><label class="form-label">${currentLang==='fr'?'Genre':'Gender'}</label>
            <select id="f-gender">
              <option value="Male" ${s.gender==='Male'?'selected':''}>${t('male')}</option>
              <option value="Female" ${s.gender==='Female'?'selected':''}>${t('female')}</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">${t('class')} <span class="required">*</span></label>
            <select id="f-class" required>
              <option value="">${currentLang==='fr'?'Choisir une classe...':'Select class...'}</option>
              ${classes.map(c=>`<option value="${c}" ${s.class===c?'selected':''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-group"><label class="form-label">${currentLang==='fr'?'École Précédente':'Previous School'}</label><input type="text" id="f-prevSchool" value="${s.prevSchool||''}"></div>
        </div>

        <div class="divider"></div>
        <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin-bottom:10px">${currentLang==='fr'?'Informations du Tuteur':'Guardian Information'}</div>
        <div class="form-grid-3">
          <div class="form-group"><label class="form-label">${currentLang==='fr'?'Nom du Tuteur':'Guardian Name'} <span class="required">*</span></label><input type="text" id="f-guardian" value="${s.guardianName||''}" required></div>
          <div class="form-group"><label class="form-label">${t('phone')} <span class="required">*</span></label><input type="tel" id="f-phone" value="${s.guardianPhone||''}" required></div>
          <div class="form-group"><label class="form-label">${currentLang==='fr'?'Adresse':'Address'}</label><input type="text" id="f-address" value="${s.address||''}"></div>
        </div>

        <div class="divider"></div>
        <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin-bottom:10px">${currentLang==='fr'?'Frais Scolaires':'School Fees'}</div>
        <div class="form-grid-3">
          <div class="form-group"><label class="form-label">${currentLang==='fr'?'Montant dû (FCFA)':'Fees Due (FCFA)'}</label><input type="number" id="f-feesDue" value="${s.feesDue||55000}"></div>
          <div class="form-group"><label class="form-label">${currentLang==='fr'?'Montant payé (FCFA)':'Fees Paid (FCFA)'}</label><input type="number" id="f-feesPaid" value="${s.feesPaid||0}"></div>
          <div class="form-group"><label class="form-label">${t('status')}</label>
            <select id="f-status">
              <option value="active" ${s.status==='active'?'selected':''}>${t('active')}</option>
              <option value="pending" ${s.status==='pending'?'selected':''}>${t('pending')}</option>
              <option value="transfer" ${s.status==='transfer'?'selected':''}>${t('transfer')}</option>
              <option value="inactive" ${s.status==='inactive'?'selected':''}>${t('inactive')}</option>
            </select>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" onclick="switchStudentTab('roster')">${t('cancel')}</button>
          <button type="submit" class="btn btn-primary"><i class="fa-solid fa-save"></i> ${t('save')}</button>
        </div>
      </form>
    </div>`);
}

function saveStudent(e, existingId) {
  e.preventDefault();
  const fn = val('f-firstName'), ln = val('f-lastName'), cls = val('f-class');
  if (!fn || !ln || !cls) { showToast(t('error_required'), 'error'); return; }

  const feesDue = parseInt(val('f-feesDue')) || 0;
  const feesPaid = parseInt(val('f-feesPaid')) || 0;
  const feesStatus = feesPaid >= feesDue ? 'paid' : feesPaid > 0 ? 'partial' : 'unpaid';

  let students = getStudents();
  if (existingId) {
    const idx = students.findIndex(s => s.id === existingId);
    if (idx >= 0) {
      students[idx] = { ...students[idx],
        firstName: fn, lastName: ln, dob: val('f-dob'), gender: val('f-gender'),
        class: cls, prevSchool: val('f-prevSchool'), guardianName: val('f-guardian'),
        guardianPhone: val('f-phone'), address: val('f-address'),
        feesDue, feesPaid, feesStatus, status: val('f-status')
      };
    }
  } else {
    students.push({
      id: uid(), matric: 'STU-' + String(1000 + students.length + 1).padStart(4,'0'),
      firstName: fn, lastName: ln, dob: val('f-dob'), gender: val('f-gender'),
      class: cls, prevSchool: val('f-prevSchool'), guardianName: val('f-guardian'),
      guardianPhone: val('f-phone'), address: val('f-address'),
      feesDue, feesPaid, feesStatus, status: val('f-status'),
      regDate: new Date().toISOString().slice(0,10)
    });
  }
  saveStudents(students);
  updateBadges();
  showToast(t('saved'), 'success');
  switchStudentTab('roster');
}

function editStudent(id) {
  const s = getStudents().find(s => s.id === id);
  if (!s) return;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  const btn = el('tab-register-btn');
  if (btn) btn.classList.add('active');
  renderRegisterForm(s);
}

function deleteStudent(id) {
  confirmDelete(t('confirm_delete'), () => {
    saveStudents(getStudents().filter(s => s.id !== id));
    updateBadges();
    showToast(t('deleted'));
    renderRoster();
  });
}

function showRegisterForm() {
  switchStudentTab('register');
}

function exportStudentsCSV() {
  const students = getStudents();
  const headers = ['Matricule','First Name','Last Name','Class','DOB','Gender','Guardian','Phone','Fees Due','Fees Paid','Status'];
  const rows = students.map(s => [s.matric,s.firstName,s.lastName,s.class,s.dob,s.gender,s.guardianName,s.guardianPhone,s.feesDue,s.feesPaid,s.status]);
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'students.csv'; a.click();
}
