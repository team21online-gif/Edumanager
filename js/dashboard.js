// ─── DASHBOARD ─────────────────────────────────────────────────
function renderDashboard() {
  const students = getStudents();
  const total = students.length;
  const attRate = classAttendanceRate();
  const paid = students.filter(s => s.feesStatus === 'paid').length;
  const feePct = total ? Math.round((paid / total) * 100) : 0;
  const teachers = getTeachers();

  const recent = [...students].sort((a,b) => b.regDate > a.regDate ? 1 : -1).slice(0, 6);
  const unpaidList = students.filter(s => s.feesStatus !== 'paid').slice(0, 4);
  const classes = getUniqueClasses().slice(0, 5);

  const schoolName = DB.get('schoolName') || 'My School';

  el('content-area').innerHTML = `
    <div class="section-header">
      <h2>${t('dashboard')} — <span style="font-weight:400;color:var(--text-secondary);font-size:14px">${schoolName}</span></h2>
      <div style="font-size:12px;color:var(--text-secondary)">${new Date().toLocaleDateString(currentLang==='fr'?'fr-FR':'en-GB', {weekday:'long',year:'numeric',month:'long',day:'numeric'})}</div>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon" style="background:var(--blue-50)"><i class="fa-solid fa-users" style="color:var(--blue-800)"></i></div>
        <div class="metric-value">${total}</div>
        <div class="metric-label">${t('total_students')}</div>
        <div class="metric-change metric-up"><i class="fa-solid fa-arrow-trend-up"></i> ${students.filter(s=>s.status==='active').length} active</div>
      </div>
      <div class="metric-card">
        <div class="metric-icon" style="background:var(--green-50)"><i class="fa-solid fa-calendar-check" style="color:var(--green-800)"></i></div>
        <div class="metric-value">${attRate}%</div>
        <div class="metric-label">${t('avg_attendance')}</div>
        <div class="metric-change ${attRate>=80?'metric-up':'metric-down'}"><i class="fa-solid fa-${attRate>=80?'arrow-trend-up':'arrow-trend-down'}"></i> This month</div>
      </div>
      <div class="metric-card">
        <div class="metric-icon" style="background:var(--amber-50)"><i class="fa-solid fa-coins" style="color:var(--amber-800)"></i></div>
        <div class="metric-value">${feePct}%</div>
        <div class="metric-label">${t('fees_collected')}</div>
        <div class="metric-change metric-down"><i class="fa-solid fa-triangle-exclamation"></i> ${students.filter(s=>s.feesStatus==='unpaid').length} unpaid</div>
      </div>
      <div class="metric-card">
        <div class="metric-icon" style="background:var(--teal-50)"><i class="fa-solid fa-chalkboard-user" style="color:var(--teal-800)"></i></div>
        <div class="metric-value">${teachers.length}</div>
        <div class="metric-label">${t('teaching_staff')}</div>
        <div class="metric-change" style="color:var(--text-secondary)">${getStaff().length} admin staff</div>
      </div>
    </div>

    <div class="quick-actions">
      <div class="qa-btn" onclick="navigate('students')">
        <i class="fa-solid fa-user-plus" style="color:var(--blue-400)"></i>
        <span>${currentLang==='fr'?'Inscrire un Élève':'Register Student'}</span>
      </div>
      <div class="qa-btn" onclick="navigate('attendance')">
        <i class="fa-solid fa-calendar-check" style="color:var(--green-400)"></i>
        <span>${currentLang==='fr'?'Marquer Présences':'Mark Attendance'}</span>
      </div>
      <div class="qa-btn" onclick="navigate('fees')">
        <i class="fa-solid fa-receipt" style="color:var(--amber-400)"></i>
        <span>${currentLang==='fr'?'Enregistrer Paiement':'Record Payment'}</span>
      </div>
      <div class="qa-btn" onclick="navigate('evaluations')">
        <i class="fa-solid fa-pen-to-square" style="color:var(--purple-400)"></i>
        <span>${currentLang==='fr'?'Entrer Notes':'Enter Grades'}</span>
      </div>
      <div class="qa-btn" onclick="navigate('reportcards')">
        <i class="fa-solid fa-file-lines" style="color:var(--coral-400)"></i>
        <span>${currentLang==='fr'?'Bulletins':'Report Cards'}</span>
      </div>
      <div class="qa-btn" onclick="navigate('reports')">
        <i class="fa-solid fa-file-chart-column" style="color:var(--teal-400)"></i>
        <span>${currentLang==='fr'?'Rapport Mensuel':'Monthly Report'}</span>
      </div>
      <div class="qa-btn" onclick="navigate('teachers')">
        <i class="fa-solid fa-chalkboard-user" style="color:var(--green-600)"></i>
        <span>${currentLang==='fr'?'Enseignants':'Teachers'}</span>
      </div>
      <div class="qa-btn" onclick="navigate('staff')">
        <i class="fa-solid fa-money-check-dollar" style="color:var(--amber-800)"></i>
        <span>${currentLang==='fr'?'Paie Personnel':'Staff Payroll'}</span>
      </div>
    </div>

    <div class="row-3">
      <div class="card">
        <div class="card-header">
          <div class="card-title">${currentLang==='fr'?'Inscriptions Récentes':'Recent Registrations'}</div>
          <span class="card-action" onclick="navigate('students')">${currentLang==='fr'?'Voir tout →':'View all →'}</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>${t('student_name')}</th><th>${t('class')}</th><th>${t('date')}</th><th>${t('status')}</th></tr></thead>
            <tbody>
              ${recent.map(s => `
                <tr>
                  <td><strong>${s.firstName} ${s.lastName}</strong><br><span class="text-muted text-sm">${s.matric}</span></td>
                  <td>${s.class}</td>
                  <td>${s.regDate}</td>
                  <td>${statusBadge(s.status)}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">${currentLang==='fr'?'Alertes':'Alerts'}</div></div>
        <div class="alert-item">
          <div class="alert-icon" style="background:var(--red-50)"><i class="fa-solid fa-triangle-exclamation" style="color:var(--red-400)"></i></div>
          <div><div class="alert-msg">${students.filter(s=>s.feesStatus==='unpaid').length} ${currentLang==='fr'?'élèves avec frais impayés':'students with unpaid fees'}</div><div class="alert-time">${currentLang==='fr'?'Aujourd\'hui':'Today'}</div></div>
        </div>
        <div class="alert-item">
          <div class="alert-icon" style="background:var(--green-50)"><i class="fa-solid fa-file-circle-check" style="color:var(--green-400)"></i></div>
          <div><div class="alert-msg">${currentLang==='fr'?'Bulletins prêts à générer':'Report cards ready to generate'}</div><div class="alert-time">${currentLang==='fr'?'Ce mois':'This month'}</div></div>
        </div>
        <div class="alert-item">
          <div class="alert-icon" style="background:var(--amber-50)"><i class="fa-solid fa-calendar-xmark" style="color:var(--amber-400)"></i></div>
          <div><div class="alert-msg">${teachers.filter(t=>t.status==='leave').length} ${currentLang==='fr'?'enseignants en congé':'teachers on leave today'}</div><div class="alert-time">${currentLang==='fr'?'Aujourd\'hui':'Today'}</div></div>
        </div>
        <div class="alert-item">
          <div class="alert-icon" style="background:var(--blue-50)"><i class="fa-solid fa-user-plus" style="color:var(--blue-400)"></i></div>
          <div><div class="alert-msg">${students.filter(s=>s.status==='pending').length} ${currentLang==='fr'?'inscriptions en attente':'registrations pending approval'}</div><div class="alert-time">${currentLang==='fr'?'Cette semaine':'This week'}</div></div>
        </div>
      </div>
    </div>

    <div class="row-2">
      <div class="card">
        <div class="card-header"><div class="card-title">${currentLang==='fr'?'Présences par Classe':'Attendance by Class'}</div></div>
        ${classes.map(cls => {
          const rate = classAttendanceRate(cls);
          const color = rate>=85?'var(--green-400)':rate>=70?'var(--amber-400)':'var(--red-400)';
          return `<div class="bar-wrap">
            <div class="bar-label-row"><span>${cls}</span><span>${rate}%</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${rate}%;background:${color}"></div></div>
          </div>`;
        }).join('')}
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">${currentLang==='fr'?'Statut des Frais':'Fees Collection'}</div></div>
        <div class="progress-circle-wrap" style="margin-bottom:16px">
          <svg width="90" height="90" viewBox="0 0 90 90">
            <circle cx="45" cy="45" r="38" fill="none" stroke="var(--gray-100)" stroke-width="11"/>
            <circle cx="45" cy="45" r="38" fill="none" stroke="var(--green-400)" stroke-width="11"
              stroke-dasharray="${(feePct/100)*238.8} ${238.8}" stroke-dashoffset="59.7" stroke-linecap="round"/>
            <text x="45" y="49" text-anchor="middle" font-size="15" font-weight="700" fill="var(--text-primary)">${feePct}%</text>
          </svg>
          <div>
            <div class="bar-wrap" style="min-width:140px">
              <div class="bar-label-row"><span>${t('paid')}</span><span style="color:var(--green-800)">${paid}</span></div>
              <div class="bar-track"><div class="bar-fill" style="width:${feePct}%;background:var(--green-400)"></div></div>
            </div>
            <div class="bar-wrap">
              <div class="bar-label-row"><span>${t('partial')}</span><span style="color:var(--amber-800)">${students.filter(s=>s.feesStatus==='partial').length}</span></div>
              <div class="bar-track"><div class="bar-fill" style="width:${Math.round(students.filter(s=>s.feesStatus==='partial').length/total*100)}%;background:var(--amber-400)"></div></div>
            </div>
            <div class="bar-wrap">
              <div class="bar-label-row"><span>${t('unpaid')}</span><span style="color:var(--red-800)">${students.filter(s=>s.feesStatus==='unpaid').length}</span></div>
              <div class="bar-track"><div class="bar-fill" style="width:${Math.round(students.filter(s=>s.feesStatus==='unpaid').length/total*100)}%;background:var(--red-400)"></div></div>
            </div>
          </div>
        </div>
        <button class="btn btn-secondary w-full" onclick="navigate('fees')">
          <i class="fa-solid fa-arrow-right"></i> ${currentLang==='fr'?'Gérer les Frais':'Manage Fees'}
        </button>
      </div>
    </div>`;
}
