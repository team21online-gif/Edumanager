// ─── REPORT CARDS MODULE ───────────────────────────────────────
let rcSelectedStudent = null;

function renderReportCards() {
  const classes = getUniqueClasses();
  const students = getStudents();
  const months = [
    {val:'2025-01',lbl:'January 2025'},{val:'2024-12',lbl:'December 2024'},
    {val:'2024-11',lbl:'November 2024'},{val:'2024-10',lbl:'October 2024'}
  ];

  el('content-area').innerHTML = `
    <div class="section-header">
      <h2>${t('reportcards')}</h2>
      <div style="display:flex;gap:10px">
        <select id="rc-class-filter" onchange="filterRCStudents()">
          <option value="">${t('all_classes')}</option>
          ${classes.map(c=>`<option value="${c}">${c}</option>`).join('')}
        </select>
        <button class="btn btn-primary" onclick="generateAllReportCardsPDF()">
          <i class="fa-solid fa-print"></i> ${currentLang==='fr'?'Imprimer Tous':'Print All PDFs'}
        </button>
      </div>
    </div>

    <div class="row-32">
      <div class="card">
        <div class="card-header">
          <div class="card-title">${currentLang==='fr'?'Sélectionner un Élève':'Select Student'}</div>
          <div class="input-with-icon" style="width:220px">
            <i class="fa-solid fa-search"></i>
            <input type="text" id="rc-search" placeholder="${t('search')}" oninput="filterRCStudents()">
          </div>
        </div>
        <div id="rc-student-list" style="max-height:520px;overflow-y:auto"></div>
      </div>

      <div class="card" id="rc-preview-card">
        <div class="card-header">
          <div class="card-title">${currentLang==='fr'?'Aperçu du Bulletin':'Report Card Preview'}</div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-secondary btn-sm" onclick="printReportCard()"><i class="fa-solid fa-print"></i></button>
            <button class="btn btn-primary btn-sm" onclick="downloadStudentRC()"><i class="fa-solid fa-download"></i> PDF</button>
          </div>
        </div>
        <div id="rc-preview-body">
          <div class="empty-state"><i class="fa-solid fa-file-lines"></i><p>${currentLang==='fr'?'Sélectionnez un élève pour voir son bulletin':'Select a student to preview their report card'}</p></div>
        </div>
      </div>
    </div>`;

  filterRCStudents();
  if (students.length > 0) selectRCStudent(students[0].id);
}

function filterRCStudents() {
  const q = (el('rc-search')?.value || '').toLowerCase();
  const cls = el('rc-class-filter')?.value || '';
  let students = getStudents();
  if (q) students = students.filter(s => `${s.firstName} ${s.lastName}`.toLowerCase().includes(q));
  if (cls) students = students.filter(s => s.class === cls);

  const colors = ['var(--blue-50)','var(--teal-50)','var(--green-50)','var(--purple-50)','var(--amber-50)'];
  const textC  = ['var(--blue-800)','var(--teal-800)','var(--green-800)','var(--purple-800)','var(--amber-800)'];

  setHTML('rc-student-list', students.length ? students.map((s,i) => {
    const avg = studentAvgAll(s.id);
    const ci = i % 5;
    const isSelected = rcSelectedStudent?.id === s.id;
    return `<div onclick="selectRCStudent('${s.id}')" style="display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--border);cursor:pointer;border-radius:6px;background:${isSelected?'var(--green-50)':'transparent'};padding:8px 10px">
      <div class="stu-avatar" style="background:${colors[ci]};color:${textC[ci]}">${initials(s.firstName,s.lastName)}</div>
      <div style="flex:1">
        <div style="font-weight:600;font-size:13px">${s.firstName} ${s.lastName}</div>
        <div class="text-sm text-muted">${s.class}</div>
      </div>
      <div style="font-size:13px;font-weight:700;color:${avg>=14?'var(--green-800)':avg>=10?'var(--amber-800)':'var(--red-800)'}">${avg !== null ? avg.toFixed(1) : '—'}</div>
    </div>`;
  }).join('') : `<div class="empty-state"><i class="fa-solid fa-users-slash"></i><p>${currentLang==='fr'?'Aucun élève':'No students found'}</p></div>`);
}

function selectRCStudent(id) {
  rcSelectedStudent = getStudents().find(s => s.id === id);
  if (!rcSelectedStudent) return;
  filterRCStudents(); // re-render to update selection
  renderRCPreview(rcSelectedStudent);
}

function renderRCPreview(s) {
  const schoolName = DB.get('schoolName') || 'École';
  const subjects = ['Mathematics','French','Sciences','History/Geography','English','Civic Education'];
  const allStudents = getStudentsByClass(s.class);

  // Calculate rankings
  const ranked = allStudents
    .map(stu => ({ id: stu.id, avg: studentAvgAll(stu.id) }))
    .filter(x => x.avg !== null)
    .sort((a,b) => b.avg - a.avg);
  const rank = ranked.findIndex(x => x.id === s.id) + 1;
  const total = allStudents.length;

  const avg = studentAvgAll(s.id);
  const monthLabel = currentLang === 'fr' ? 'Janvier 2025' : 'January 2025';

  const att = getAttendance().filter(a => a.studentId === s.id);
  const daysPresent = att.filter(a => a.status !== 'absent').length;
  const daysTotal = att.length || 22;

  let rowsHTML = subjects.map(sub => {
    const subGrades = getGrades().filter(g => g.studentId === s.id && g.subject === sub);
    if (!subGrades.length) return '';
    const stuAvg = (subGrades.reduce((a,b)=>a+b.score,0)/subGrades.length).toFixed(1);
    const classGrades = getGrades().filter(g => g.class === s.class && g.subject === sub);
    const classAvg = classGrades.length ? (classGrades.reduce((a,b)=>a+b.score,0)/classGrades.length).toFixed(1) : '—';
    const lbl = gradeLabel(parseFloat(stuAvg));
    return `<tr>
      <td>${sub}</td>
      <td style="font-weight:700;text-align:center;color:${parseFloat(stuAvg)>=14?'#27500A':parseFloat(stuAvg)>=10?'#633806':'#791F1F'}">${stuAvg}</td>
      <td style="text-align:center">${classAvg}</td>
      <td>${lbl}</td>
    </tr>`;
  }).filter(Boolean).join('');

  const conduct = ['Très Bonne','Bonne','Assez Bonne'][Math.floor(Math.random()*3)];
  const appreciation = avg >= 14 ? (currentLang==='fr'?'Excellent travail. Continuez ainsi!':'Excellent work. Keep it up!') :
    avg >= 10 ? (currentLang==='fr'?'Travail satisfaisant. Des efforts supplémentaires sont encouragés.':'Satisfactory work. Further effort is encouraged.') :
    (currentLang==='fr'?'Des efforts supplémentaires sont nécessaires. Nous comptons sur vous.':'Extra effort is needed. We count on you.');

  setHTML('rc-preview-body', `
    <div class="rc-preview" id="rc-print-area">
      <div class="rc-school-header">
        <div class="rc-school-name">${schoolName.toUpperCase()}</div>
        <div class="rc-school-sub">
          Yaoundé, Cameroun<br>
          ${currentLang==='fr'?'Année Scolaire':'School Year'} 2024–2025 &nbsp;·&nbsp;
          ${currentLang==='fr'?'Bulletin du Mois de':'Monthly Report —'} ${monthLabel}
        </div>
      </div>

      <div class="rc-info-grid">
        <div class="rc-info-item"><span class="rc-key">${currentLang==='fr'?'Nom:':'Name:'}</span><span class="rc-val">${s.lastName.toUpperCase()} ${s.firstName}</span></div>
        <div class="rc-info-item"><span class="rc-key">${t('class')}:</span><span class="rc-val">${s.class}</span></div>
        <div class="rc-info-item"><span class="rc-key">Matricule:</span><span class="rc-val">${s.matric}</span></div>
        <div class="rc-info-item"><span class="rc-key">${t('rank')}:</span><span class="rc-val">${rank > 0 ? rank+'e / '+total : '—'}</span></div>
      </div>

      <table class="rc-grades">
        <thead><tr>
          <th>${currentLang==='fr'?'Matière':'Subject'}</th>
          <th style="text-align:center">${currentLang==='fr'?'Note/20':'Score/20'}</th>
          <th style="text-align:center">${currentLang==='fr'?'Moy. Classe':'Class Avg'}</th>
          <th>${currentLang==='fr'?'Appréciation':'Grade'}</th>
        </tr></thead>
        <tbody>
          ${rowsHTML || `<tr><td colspan="4" style="text-align:center;color:#999">${currentLang==='fr'?'Aucune note saisie':'No grades entered'}</td></tr>`}
        </tbody>
        <tfoot>
          <tr class="total-row">
            <td>${currentLang==='fr'?'Moyenne Générale':'Overall Average'}</td>
            <td style="text-align:center">${avg !== null ? avg.toFixed(1) : '—'}</td>
            <td style="text-align:center">—</td>
            <td>${avg !== null ? gradeLabel(avg) : '—'}</td>
          </tr>
        </tfoot>
      </table>

      <div class="rc-comment">
        ${currentLang==='fr'?'Conduite':'Conduct'}: ${conduct} &nbsp;·&nbsp;
        ${currentLang==='fr'?'Présences':'Attendance'}: ${daysPresent}/${daysTotal} ${currentLang==='fr'?'jours':'days'}<br>
        ${currentLang==='fr'?'Appréciation':'Teacher Note'}: ${appreciation}
      </div>

      <div class="rc-footer">
        <span>${currentLang==='fr'?'Signature Directeur/Directrice':'Principal Signature'}: ___________</span>
        <span>${currentLang==='fr'?'Signature Parent/Tuteur':'Parent/Guardian Signature'}: ___________</span>
      </div>
    </div>`);
}

function printReportCard() {
  window.print();
}

function downloadStudentRC() {
  if (!rcSelectedStudent) { showToast(currentLang==='fr'?'Sélectionnez un élève':'Select a student first', 'error'); return; }
  generateReportCardPDF(rcSelectedStudent);
}

function generateAllReportCardsPDF() {
  const students = getStudents().slice(0, 10); // batch of 10
  generateBatchReportCardsPDF(students);
}
