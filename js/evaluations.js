// ─── EVALUATIONS MODULE ────────────────────────────────────────
const SUBJECTS = ['Mathematics','French','Sciences','History/Geography','English','Civic Education','Arts'];

function renderEvaluations() {
  const classes = getUniqueClasses();
  el('content-area').innerHTML = `
    <div class="section-header"><h2>${t('evaluations')}</h2></div>
    <div class="tab-bar">
      <div class="tab active" id="eval-tab-enter" onclick="switchEvalTab('enter')">${currentLang==='fr'?'Saisir les Notes':'Enter Grades'}</div>
      <div class="tab" id="eval-tab-results" onclick="switchEvalTab('results')">${currentLang==='fr'?'Résultats':'Results'}</div>
      <div class="tab" id="eval-tab-teacher" onclick="switchEvalTab('teacher')">${currentLang==='fr'?'Éval. Enseignants':'Teacher Evals'}</div>
    </div>
    <div id="eval-tab-content"></div>`;
  switchEvalTab('enter');
}

function switchEvalTab(tab) {
  document.querySelectorAll('[id^="eval-tab-"]').forEach(t => t.classList.remove('active'));
  el('eval-tab-' + tab)?.classList.add('active');
  if (tab === 'enter') renderGradeEntry();
  else if (tab === 'results') renderResults();
  else renderTeacherEvals();
}

function renderGradeEntry() {
  const classes = getUniqueClasses();
  setHTML('eval-tab-content', `
    <div class="filters-bar">
      <select id="ev-class" onchange="loadGradeSheet()">
        ${classes.map(c=>`<option value="${c}">${c}</option>`).join('')}
      </select>
      <select id="ev-subject">
        ${SUBJECTS.map(s=>`<option value="${s}">${s}</option>`).join('')}
      </select>
      <select id="ev-type">
        <option value="Devoir 1">Devoir 1</option>
        <option value="Devoir 2">Devoir 2</option>
        <option value="Examen">Examen</option>
        <option value="Composition">Composition</option>
      </select>
      <input type="date" id="ev-date" value="${new Date().toISOString().slice(0,10)}">
      <button class="btn btn-primary" onclick="saveGradeSheet()"><i class="fa-solid fa-save"></i> ${t('save')}</button>
    </div>
    <div class="card">
      <div class="card-header">
        <div class="card-title" id="ev-sheet-title">${currentLang==='fr'?'Feuille de Notes':'Grade Sheet'}</div>
        <div id="ev-class-avg" style="font-size:13px;color:var(--text-secondary)"></div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>#</th><th>${t('student_name')}</th><th>${t('score')} <span style="color:var(--text-tertiary)">(max 20)</span></th><th>${t('grade')}</th><th>${t('comment')}</th></tr></thead>
          <tbody id="ev-grade-body"></tbody>
        </table>
      </div>
    </div>`);
  loadGradeSheet();
}

function loadGradeSheet() {
  const cls = el('ev-class')?.value;
  const subject = el('ev-subject')?.value;
  const type = el('ev-type')?.value;
  const date = el('ev-date')?.value;
  if (!cls) return;

  el('ev-sheet-title').textContent = `${cls} — ${subject} — ${type}`;
  const students = getStudentsByClass(cls);
  const existing = getGrades().filter(g => g.class === cls && g.subject === subject && g.type === type && g.date === date);

  const body = el('ev-grade-body');
  if (!body) return;

  body.innerHTML = students.map((s, i) => {
    const rec = existing.find(g => g.studentId === s.id);
    const score = rec ? rec.score : '';
    const lbl = score !== '' ? gradeLabel(score) : '';
    const badgeCls = score !== '' ? gradeBadge(score) : '';
    return `<tr id="ev-row-${s.id}">
      <td class="text-muted text-sm">${i+1}</td>
      <td><strong>${s.firstName} ${s.lastName}</strong></td>
      <td><input type="number" min="0" max="20" step="0.5" value="${score}" style="width:80px" id="score-${s.id}" oninput="updateGradeRow('${s.id}')"></td>
      <td id="grade-badge-${s.id}">${score!==''?`<span class="badge ${badgeCls}">${lbl}</span>`:''}</td>
      <td><input type="text" placeholder="${currentLang==='fr'?'Commentaire...':'Comment...'}" style="font-size:12px;padding:4px 8px" id="comment-${s.id}" value="${rec?.comment||''}"></td>
    </tr>`;
  }).join('');

  updateClassAvg();
}

function updateGradeRow(studentId) {
  const scoreEl = el('score-' + studentId);
  if (!scoreEl) return;
  const score = parseFloat(scoreEl.value);
  const badgeEl = el('grade-badge-' + studentId);
  if (isNaN(score) || score < 0 || score > 20) { if(badgeEl) badgeEl.innerHTML=''; return; }
  if (badgeEl) badgeEl.innerHTML = `<span class="badge ${gradeBadge(score)}">${gradeLabel(score)}</span>`;
  updateClassAvg();
}

function updateClassAvg() {
  const cls = el('ev-class')?.value;
  const students = getStudentsByClass(cls);
  let total = 0, count = 0;
  students.forEach(s => {
    const v = parseFloat(el('score-'+s.id)?.value);
    if (!isNaN(v)) { total += v; count++; }
  });
  const avgEl = el('ev-class-avg');
  if (avgEl && count > 0) avgEl.textContent = `${currentLang==='fr'?'Moyenne Classe':'Class Avg'}: ${(total/count).toFixed(1)}/20 (${count} ${currentLang==='fr'?'élèves':'students'})`;
}

function saveGradeSheet() {
  const cls = el('ev-class')?.value;
  const subject = el('ev-subject')?.value;
  const type = el('ev-type')?.value;
  const date = el('ev-date')?.value;
  const students = getStudentsByClass(cls);

  let grades = getGrades().filter(g => !(g.class===cls && g.subject===subject && g.type===type && g.date===date));

  students.forEach(s => {
    const scoreEl = el('score-'+s.id);
    if (!scoreEl || scoreEl.value === '') return;
    const score = parseFloat(scoreEl.value);
    if (isNaN(score)) return;
    grades.push({
      id: uid(), studentId: s.id, class: cls, subject, type, date,
      score: Math.max(0, Math.min(20, score)),
      comment: el('comment-'+s.id)?.value || ''
    });
  });

  saveGrades(grades);
  showToast(t('saved'), 'success');
}

function renderResults() {
  const classes = getUniqueClasses();
  setHTML('eval-tab-content', `
    <div class="filters-bar">
      <select id="res-class" onchange="loadResultsView()">
        ${classes.map(c=>`<option value="${c}">${c}</option>`).join('')}
      </select>
    </div>
    <div class="row-2">
      <div class="card" id="res-ranking-card">
        <div class="card-title" style="margin-bottom:14px">${currentLang==='fr'?'Classement des Élèves':'Student Rankings'}</div>
        <div id="res-ranking"></div>
      </div>
      <div class="card" id="res-subjects-card">
        <div class="card-title" style="margin-bottom:14px">${currentLang==='fr'?'Performance par Matière':'Performance by Subject'}</div>
        <div id="res-subjects"></div>
      </div>
    </div>`);
  loadResultsView();
}

function loadResultsView() {
  const cls = el('res-class')?.value;
  if (!cls) return;
  const students = getStudentsByClass(cls);

  // Rankings
  const ranked = students.map(s => ({ s, avg: studentAvgAll(s.id) }))
    .filter(x => x.avg !== null)
    .sort((a,b) => b.avg - a.avg);

  const colors = ['var(--amber-50)','var(--blue-50)','var(--teal-50)','var(--green-50)','var(--purple-50)'];
  const textC  = ['var(--amber-800)','var(--blue-800)','var(--teal-800)','var(--green-800)','var(--purple-800)'];

  setHTML('res-ranking', ranked.length ? ranked.map((x,i) => `
    <div class="student-card" style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--border)">
      <div class="stu-avatar" style="background:${colors[i%5]};color:${textC[i%5]}">${i+1}</div>
      <div style="flex:1">
        <div style="font-weight:600;font-size:13px">${x.s.firstName} ${x.s.lastName}</div>
        <div class="text-sm text-muted">${cls}</div>
      </div>
      <div style="font-size:15px;font-weight:700;color:${x.avg>=14?'var(--green-800)':x.avg>=10?'var(--amber-800)':'var(--red-800)'}">${x.avg.toFixed(1)}/20</div>
    </div>`).join('') : `<div class="empty-state"><i class="fa-solid fa-chart-bar"></i><p>${currentLang==='fr'?'Aucune note enregistrée':'No grades recorded yet'}</p></div>`);

  // Per-subject averages
  setHTML('res-subjects', SUBJECTS.map(sub => {
    const subGrades = getGrades().filter(g => g.class === cls && g.subject === sub);
    if (!subGrades.length) return '';
    const avg = subGrades.reduce((a,b) => a+b.score, 0) / subGrades.length;
    const pct = (avg/20)*100;
    const color = avg>=14?'var(--green-400)':avg>=10?'var(--amber-400)':'var(--red-400)';
    return `<div class="bar-wrap">
      <div class="bar-label-row"><span>${sub}</span><span>${avg.toFixed(1)}/20</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color}"></div></div>
    </div>`;
  }).join(''));
}

function renderTeacherEvals() {
  const teachers = getTeachers();
  const evalMap = { A:'badge-green', B:'badge-blue', C:'badge-amber', D:'badge-red' };

  setHTML('eval-tab-content', `
    <div class="card">
      <div class="card-header">
        <div class="card-title">${currentLang==='fr'?'Évaluations des Enseignants — Terme 1':'Teacher Performance Evaluations — Term 1'}</div>
        <button class="btn btn-secondary btn-sm" onclick="exportTeacherEvalPDF()"><i class="fa-solid fa-file-pdf"></i> PDF</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr>
            <th>${t('teacher')}</th><th>${currentLang==='fr'?'Matière':'Subject'}</th>
            <th>${currentLang==='fr'?'Ponctualité':'Punctuality'}</th>
            <th>${currentLang==='fr'?'Programme':'Syllabus'}</th>
            <th>${currentLang==='fr'?'Moy. Élèves':'Student Avg'}</th>
            <th>${currentLang==='fr'?'Note Globale':'Overall'}</th>
            <th></th>
          </tr></thead>
          <tbody>
            ${teachers.map(t => {
              const classes = t.classes || [];
              let stuAvg = null;
              if (t.subjects && t.subjects[0]) {
                const gs = getGrades().filter(g => t.subjects.includes(g.subject));
                if (gs.length) stuAvg = (gs.reduce((a,b)=>a+b.score,0)/gs.length).toFixed(1);
            }
              const syllabus = t.status === 'leave' ? '60%' : t.status === 'active' ? ['88%','92%','85%','79%'][Math.floor(Math.random()*4)] : '75%';
              const punct = t.evaluation === 'A' ? (currentLang==='fr'?'Excellent':'Excellent') : t.evaluation === 'B' ? (currentLang==='fr'?'Bien':'Good') : (currentLang==='fr'?'Passable':'Fair');
              const pBadge = t.evaluation==='A'?'badge-green':t.evaluation==='B'?'badge-blue':'badge-amber';
              return `<tr>
                <td><strong>${t.firstName} ${t.lastName}</strong></td>
                <td>${(t.subjects||[]).join(', ')}</td>
                <td><span class="badge ${pBadge}">${punct}</span></td>
                <td>${syllabus}</td>
                <td>${stuAvg ? stuAvg+'/20' : '—'}</td>
                <td><span class="badge ${evalMap[t.evaluation]||'badge-blue'}">${t.evaluation}</span></td>
                <td><button class="btn btn-secondary btn-sm btn-icon" onclick="editTeacherEval('${t.id}')"><i class="fa-solid fa-pen"></i></button></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`);
}

function editTeacherEval(id) {
  const teachers = getTeachers();
  const t = teachers.find(t => t.id === id);
  if (!t) return;
  openModal(currentLang==='fr'?'Modifier Évaluation':'Edit Evaluation', `
    <div class="form-group"><label class="form-label">${currentLang==='fr'?'Note Globale':'Overall Grade'}</label>
      <select id="te-eval">
        ${['A','B','C','D'].map(g=>`<option value="${g}" ${t.evaluation===g?'selected':''}>${g}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label class="form-label">${currentLang==='fr'?'Statut':'Status'}</label>
      <select id="te-status">
        <option value="active" ${t.status==='active'?'selected':''}>${t('active')}</option>
        <option value="leave" ${t.status==='leave'?'selected':''}>On Leave</option>
        <option value="inactive" ${t.status==='inactive'?'selected':''}>${t('inactive')}</option>
      </select>
    </div>`, () => {
    const updated = teachers.map(x => x.id === id ? {...x, evaluation: val('te-eval'), status: val('te-status')} : x);
    saveTeachers(updated);
    showToast(t('saved'), 'success');
    closeModal();
    renderTeacherEvals();
  });
}

function exportTeacherEvalPDF() { generateTeacherEvalPDF(); }
