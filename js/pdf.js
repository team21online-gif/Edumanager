// ─── PDF GENERATION ────────────────────────────────────────────
function getPDF() { return new window.jspdf.jsPDF(); }

function schoolHeader(doc, title) {
  const school = DB.get('schoolName') || 'École';
  doc.setFillColor(39, 80, 10);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14); doc.setFont('helvetica','bold');
  doc.text(school.toUpperCase(), 105, 11, { align: 'center' });
  doc.setFontSize(9); doc.setFont('helvetica','normal');
  doc.text(title, 105, 18, { align: 'center' });
  doc.text(`${currentLang==='fr'?'Généré le':'Generated'}: ${new Date().toLocaleDateString()}`, 105, 23, { align: 'center' });
  doc.setTextColor(30, 30, 30);
  return 34;
}

// ─── REPORT CARD PDF ───────────────────────────────────────────
function generateReportCardPDF(student) {
  const doc = getPDF();
  const school = DB.get('schoolName') || 'École';
  const subjects = ['Mathematics','French','Sciences','History/Geography','English','Civic Education'];

  doc.setFillColor(39, 80, 10);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14); doc.setFont('helvetica','bold');
  doc.text(school.toUpperCase(), 105, 12, {align:'center'});
  doc.setFontSize(10); doc.setFont('helvetica','normal');
  doc.text(`${currentLang==='fr'?'BULLETIN DE NOTES':'REPORT CARD'} — ${currentLang==='fr'?'Janvier 2025':'January 2025'}`, 105, 20, {align:'center'});
  doc.text('Année Scolaire / School Year 2024–2025', 105, 26, {align:'center'});

  doc.setTextColor(30, 30, 30);
  let y = 38;
  doc.setFillColor(234, 243, 222);
  doc.rect(10, y, 190, 22, 'F');
  doc.setFontSize(10); doc.setFont('helvetica','bold');
  doc.text(`${currentLang==='fr'?'Élève':'Student'}: ${student.lastName.toUpperCase()} ${student.firstName}`, 14, y+7);
  doc.text(`${currentLang==='fr'?'Classe':'Class'}: ${student.class}`, 14, y+14);
  doc.text(`Matricule: ${student.matric}`, 120, y+7);

  const allStudents = getStudentsByClass(student.class);
  const ranked = allStudents.map(s=>({id:s.id,avg:studentAvgAll(s.id)})).filter(x=>x.avg!==null).sort((a,b)=>b.avg-a.avg);
  const rank = ranked.findIndex(x=>x.id===student.id)+1;
  doc.text(`${currentLang==='fr'?'Rang':'Rank'}: ${rank>0?rank+'/'+ allStudents.length:'—'}`, 120, y+14);

  y += 28;
  const head = currentLang==='fr'
    ? [['Matière','Note/20','Moy. Classe','Appréciation']]
    : [['Subject','Score/20','Class Avg','Grade']];

  const body = subjects.map(sub => {
    const gs = getGrades().filter(g=>g.studentId===student.id&&g.subject===sub);
    if (!gs.length) return null;
    const avg = (gs.reduce((a,b)=>a+b.score,0)/gs.length).toFixed(1);
    const cls = getGrades().filter(g=>g.class===student.class&&g.subject===sub);
    const cAvg = cls.length?(cls.reduce((a,b)=>a+b.score,0)/cls.length).toFixed(1):'—';
    return [sub, avg, cAvg, gradeLabel(parseFloat(avg))];
  }).filter(Boolean);

  const overall = studentAvgAll(student.id);
  if (overall !== null) body.push([currentLang==='fr'?'MOYENNE GÉNÉRALE':'OVERALL AVERAGE', overall.toFixed(1), '—', gradeLabel(overall)]);

  doc.autoTable({
    head, body, startY: y,
    headStyles: { fillColor: [99, 153, 34], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 252, 240] },
    bodyStyles: { fontSize: 10 },
    columnStyles: { 0:{cellWidth:70}, 1:{cellWidth:30,halign:'center'}, 2:{cellWidth:35,halign:'center'} }
  });

  y = doc.lastAutoTable.finalY + 10;
  const att = getAttendance().filter(a=>a.studentId===student.id);
  const daysPresent = att.filter(a=>a.status!=='absent').length;
  doc.setFontSize(9);
  doc.setFillColor(234, 243, 222);
  doc.rect(10, y, 190, 18, 'F');
  doc.text(`${currentLang==='fr'?'Conduite':'Conduct'}: Bonne  |  ${currentLang==='fr'?'Présences':'Attendance'}: ${daysPresent}/${att.length||22} jours`, 14, y+7);
  doc.text(`${currentLang==='fr'?'Appréciation':'Note'}: ${overall>=14?'Excellent travail':'Des efforts sont encouragés'}`, 14, y+14);

  y += 26;
  doc.setFontSize(9);
  doc.text(`${currentLang==='fr'?'Signature Directeur':'Principal Signature'}: _________________`, 14, y);
  doc.text(`${currentLang==='fr'?'Signature Parent':'Parent Signature'}: _________________`, 120, y);

  doc.save(`bulletin_${student.lastName}_${student.firstName}.pdf`);
  showToast('PDF downloaded!', 'success');
}

// ─── BATCH REPORT CARDS ────────────────────────────────────────
function generateBatchReportCardsPDF(students) {
  if (!students.length) { showToast('No students to export','error'); return; }
  // For simplicity, generate the first student and notify
  generateReportCardPDF(students[0]);
  showToast(`${students.length} report cards — generating first as sample`, 'success');
}

// ─── ATTENDANCE PDF ────────────────────────────────────────────
function generateAttendancePDF(cls, date) {
  const doc = getPDF();
  let y = schoolHeader(doc, `${currentLang==='fr'?'FEUILLE DE PRÉSENCE':'ATTENDANCE SHEET'} — ${cls} — ${date}`);

  const students = getStudentsByClass(cls);
  const existing = getAttendance().filter(a=>a.class===cls&&a.date===date);

  const head = [['#', currentLang==='fr'?'Nom de l\'Élève':'Student Name', currentLang==='fr'?'Statut':'Status', currentLang==='fr'?'Note':'Note']];
  const body = students.map((s,i) => {
    const rec = existing.find(a=>a.studentId===s.id);
    return [String(i+1), `${s.firstName} ${s.lastName}`, rec?rec.status:'present', ''];
  });

  doc.autoTable({ head, body, startY: y, headStyles:{fillColor:[99,153,34], textColor:255}, styles:{fontSize:10} });
  doc.save(`attendance_${cls}_${date}.pdf`);
  showToast('Attendance PDF downloaded!', 'success');
}

// ─── FEES PDF ──────────────────────────────────────────────────
function generateFeesPDF() {
  const doc = getPDF();
  let y = schoolHeader(doc, `${currentLang==='fr'?'RAPPORT DES FRAIS SCOLAIRES':'SCHOOL FEES REPORT'} — ${currentLang==='fr'?'Janvier 2025':'January 2025'}`);

  const students = getStudents();
  const head = [['Matricule', currentLang==='fr'?'Élève':'Student', currentLang==='fr'?'Classe':'Class', currentLang==='fr'?'Dû':'Due', currentLang==='fr'?'Payé':'Paid', currentLang==='fr'?'Solde':'Balance', currentLang==='fr'?'Statut':'Status']];
  const body = students.map(s => [
    s.matric, `${s.firstName} ${s.lastName}`, s.class,
    fmtFCFA(s.feesDue), fmtFCFA(s.feesPaid), fmtFCFA(s.feesDue-s.feesPaid), s.feesStatus
  ]);

  doc.autoTable({ head, body, startY: y, headStyles:{fillColor:[99,153,34],textColor:255}, styles:{fontSize:9},
    columnStyles:{3:{halign:'right'},4:{halign:'right'},5:{halign:'right'}} });

  const total = students.reduce((a,s)=>a+(s.feesDue-s.feesPaid),0);
  const fy = doc.lastAutoTable.finalY + 8;
  doc.setFontSize(11); doc.setFont('helvetica','bold');
  doc.text(`${currentLang==='fr'?'Total Impayé':'Total Outstanding'}: ${fmtFCFA(total)}`, 140, fy);

  doc.save('fees_report.pdf');
  showToast('Fees PDF downloaded!', 'success');
}

// ─── PAYROLL PDF ───────────────────────────────────────────────
function generateStaffPayrollPDF() {
  const doc = getPDF();
  const month = currentLang==='fr'?'Janvier 2025':'January 2025';
  let y = schoolHeader(doc, `${currentLang==='fr'?'FICHE DE PAIE':'PAYROLL SHEET'} — ${month}`);

  const staff = [...getTeachers().map(t=>({...t,role:(t.subjects||[]).join(', ')})), ...getStaff()];
  const head = [[currentLang==='fr'?'Personnel':'Staff', currentLang==='fr'?'Rôle':'Role', currentLang==='fr'?'Salaire':'Salary', currentLang==='fr'?'Indemnités':'Allowances', currentLang==='fr'?'Retenues':'Deductions', currentLang==='fr'?'Net à Payer':'Net Pay']];
  const body = staff.map(s => {
    const net = (s.salary||0)+(s.allowances||0)-(s.deductions||0);
    return [`${s.firstName} ${s.lastName}`, s.role||'—', fmtFCFA(s.salary), fmtFCFA(s.allowances||0), fmtFCFA(s.deductions||0), fmtFCFA(net)];
  });

  doc.autoTable({ head, body, startY: y, headStyles:{fillColor:[99,153,34],textColor:255}, styles:{fontSize:9} });

  const totalNet = staff.reduce((a,s)=>a+(s.salary||0)+(s.allowances||0)-(s.deductions||0),0);
  const fy = doc.lastAutoTable.finalY+8;
  doc.setFontSize(11); doc.setFont('helvetica','bold');
  doc.text(`${currentLang==='fr'?'Total Masse Salariale':'Total Payroll'}: ${fmtFCFA(totalNet)}`, 120, fy);

  doc.save('payroll.pdf');
  showToast('Payroll PDF downloaded!', 'success');
}

// ─── TEACHER EVAL PDF ──────────────────────────────────────────
function generateTeacherEvalPDF() {
  const doc = getPDF();
  let y = schoolHeader(doc, currentLang==='fr'?'ÉVALUATIONS DES ENSEIGNANTS — TERME 1':'TEACHER EVALUATIONS — TERM 1');
  const teachers = getTeachers();
  const head = [[currentLang==='fr'?'Enseignant':'Teacher', currentLang==='fr'?'Matières':'Subjects', currentLang==='fr'?'Statut':'Status', currentLang==='fr'?'Note':'Grade']];
  const body = teachers.map(t => [`${t.firstName} ${t.lastName}`, (t.subjects||[]).join(', '), t.status, t.evaluation||'B']);
  doc.autoTable({ head, body, startY: y, headStyles:{fillColor:[99,153,34],textColor:255}, styles:{fontSize:10} });
  doc.save('teacher_evaluations.pdf');
  showToast('PDF downloaded!', 'success');
}

// ─── FULL MONTHLY REPORT PDF ───────────────────────────────────
function generateFullReportPDF() {
  const doc = getPDF();
  const school = DB.get('schoolName') || 'École';
  const students = getStudents();
  const teachers = getTeachers();
  const grades = getGrades();
  const month = currentLang==='fr'?'Janvier 2025':'January 2025';

  // Cover page
  doc.setFillColor(39, 80, 10);
  doc.rect(0, 0, 210, 297, 'F');
  doc.setTextColor(255,255,255);
  doc.setFontSize(22); doc.setFont('helvetica','bold');
  doc.text(school.toUpperCase(), 105, 100, {align:'center'});
  doc.setFontSize(16);
  doc.text(currentLang==='fr'?'RAPPORT MENSUEL':'MONTHLY SCHOOL REPORT', 105, 120, {align:'center'});
  doc.setFontSize(14); doc.setFont('helvetica','normal');
  doc.text(month, 105, 135, {align:'center'});
  doc.text('Année Scolaire / School Year 2024–2025', 105, 145, {align:'center'});
  doc.setFontSize(10);
  doc.text(`${currentLang==='fr'?'Généré le':'Generated on'}: ${new Date().toLocaleDateString()}`, 105, 165, {align:'center'});
  doc.setFontSize(11);
  doc.text([
    `${currentLang==='fr'?'Total Élèves':'Total Students'}: ${students.length}`,
    `${currentLang==='fr'?'Enseignants':'Teachers'}: ${teachers.length}`,
    `${currentLang==='fr'?'Taux de Présence':'Attendance Rate'}: ${classAttendanceRate()}%`,
    `${currentLang==='fr'?'Frais Collectés':'Fees Collected'}: ${Math.round(students.filter(s=>s.feesStatus==='paid').length/students.length*100)}%`
  ], 105, 185, {align:'center'});

  // Page 2 — Enrollment
  doc.addPage();
  let y = schoolHeader(doc, `1. ${currentLang==='fr'?'RÉSUMÉ DES INSCRIPTIONS':'ENROLLMENT SUMMARY'}`);

  const statCounts = {active:0,pending:0,transfer:0,inactive:0};
  students.forEach(s => { statCounts[s.status] = (statCounts[s.status]||0)+1; });
  doc.autoTable({
    head:[[currentLang==='fr'?'Statut':'Status', currentLang==='fr'?'Nombre':'Count']],
    body: Object.entries(statCounts).map(([k,v])=>[k,v]),
    startY: y, headStyles:{fillColor:[99,153,34],textColor:255}, styles:{fontSize:11}
  });

  // Page 3 — Fees
  doc.addPage();
  y = schoolHeader(doc, `2. ${currentLang==='fr'?'ÉTAT DES FRAIS SCOLAIRES':'FEES STATUS'}`);
  const feeBody = [
    [currentLang==='fr'?'Payé':'Paid', students.filter(s=>s.feesStatus==='paid').length, fmtFCFA(students.filter(s=>s.feesStatus==='paid').reduce((a,s)=>a+s.feesPaid,0))],
    [currentLang==='fr'?'Partiel':'Partial', students.filter(s=>s.feesStatus==='partial').length, fmtFCFA(students.filter(s=>s.feesStatus==='partial').reduce((a,s)=>a+s.feesPaid,0))],
    [currentLang==='fr'?'Impayé':'Unpaid', students.filter(s=>s.feesStatus==='unpaid').length, '0 FCFA'],
    [currentLang==='fr'?'TOTAL':'TOTAL', students.length, fmtFCFA(students.reduce((a,s)=>a+s.feesPaid,0))]
  ];
  doc.autoTable({
    head:[[currentLang==='fr'?'Statut':'Status', currentLang==='fr'?'Élèves':'Students', currentLang==='fr'?'Montant':'Amount']],
    body: feeBody, startY: y, headStyles:{fillColor:[99,153,34],textColor:255}, styles:{fontSize:11}
  });

  // Page 4 — Academic
  doc.addPage();
  y = schoolHeader(doc, `3. ${currentLang==='fr'?'PERFORMANCE ACADÉMIQUE':'ACADEMIC PERFORMANCE'}`);
  const SUBJ = ['Mathematics','French','Sciences','History/Geography','English'];
  const perfBody = SUBJ.map(sub => {
    const gs = grades.filter(g=>g.subject===sub);
    const avg = gs.length ? (gs.reduce((a,b)=>a+b.score,0)/gs.length).toFixed(1) : '—';
    return [sub, gs.length, avg, gs.length ? gradeLabel(parseFloat(avg)) : '—'];
  });
  doc.autoTable({
    head:[[currentLang==='fr'?'Matière':'Subject', currentLang==='fr'?'Notes':'Grades', currentLang==='fr'?'Moyenne':'Average', currentLang==='fr'?'Appréciation':'Grade']],
    body: perfBody, startY: y, headStyles:{fillColor:[99,153,34],textColor:255}, styles:{fontSize:11}
  });

  // Page 5 — Payroll summary
  doc.addPage();
  y = schoolHeader(doc, `4. ${currentLang==='fr'?'RÉSUMÉ PAIE DU PERSONNEL':'STAFF PAYROLL SUMMARY'}`);
  const allStaff = [...teachers.map(t=>({...t,role:(t.subjects||[]).join(', ')})), ...getStaff()];
  const payBody = allStaff.map(s => {
    const net=(s.salary||0)+(s.allowances||0)-(s.deductions||0);
    return [`${s.firstName} ${s.lastName}`, s.role||'—', fmtFCFA(net), s.status||'pending'];
  });
  doc.autoTable({ head:[[currentLang==='fr'?'Personnel':'Staff','Role','Net Pay','Status']], body:payBody, startY:y, headStyles:{fillColor:[99,153,34],textColor:255}, styles:{fontSize:10} });

  doc.save(`rapport_mensuel_${month.replace(' ','_')}.pdf`);
  showToast(currentLang==='fr'?'Rapport PDF téléchargé!':'Monthly report PDF downloaded!', 'success');
}
