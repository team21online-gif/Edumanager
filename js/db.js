// ─── DATABASE (localStorage) ───────────────────────────────────
const DB = {
  get(key) { try { return JSON.parse(localStorage.getItem('emu_'+key)) || null; } catch { return null; } },
  set(key, val) { localStorage.setItem('emu_'+key, JSON.stringify(val)); },
  del(key) { localStorage.removeItem('emu_'+key); }
};

function dbGet(key, def=[]) { return DB.get(key) ?? def; }
function dbSet(key, val) { DB.set(key, val); return val; }

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }

// ─── SEED SAMPLE DATA ──────────────────────────────────────────
function seedData() {
  if (DB.get('seeded')) return;

  const classes = ['CP-A','CE1-A','CE1-B','CE2-A','CE2-B','CM1-A','CM1-B','CM2-A','CM2-B',
                   '6ème-A','6ème-B','5ème-A','5ème-B','4ème-A','4ème-B','3ème-A',
                   'Seconde-A','Première-A','Terminale-A'];

  const firstNames = ['Amara','Josué','Blandine','Eric','Fatima','Christelle','Jean-Paul','Marie',
    'François','Aïcha','Samuel','Nadia','Patrick','Céleste','Ibrahim','Sandrine',
    'Rodrigue','Esther','Alain','Miriam','Kevin','Rachel','Thierry','Grâce'];
  const lastNames = ['Tchamba','Mfou','Nkolo','Djoukam','Yaya','Obam','Atangana','Essomba',
    'Biyong','Fouda','Nyobe','Ndoumbe','Abena','Ekobena','Kamga','Mbarga','Talla','Nnanga'];

  const subjects = ['Mathematics','French','Sciences','History/Geography','English','Civic Education','Arts'];

  // Students
  const students = [];
  for (let i = 0; i < 60; i++) {
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[i % lastNames.length];
    const cls = classes[i % classes.length];
    const feesDue = [45000, 55000, 65000, 75000, 85000][i % 5];
    const feesPaid = [0, feesDue/2, feesDue][i % 3];
    students.push({
      id: uid(), firstName: fn, lastName: ln,
      dob: `201${(i%4)+1}-0${(i%9)+1}-${10+(i%20)}`,
      gender: i % 3 === 0 ? 'Female' : 'Male',
      class: cls, guardianName: `M./Mme ${ln}`,
      guardianPhone: `6${(i%9)+1}${i} ${(i*7)%100} ${(i*3)%100}`.slice(0,12),
      address: ['Bastos','Melen','Essos','Biyem-Assi','Nsimeyong','Mokolo'][i%6] + ', Yaoundé',
      prevSchool: i % 4 === 0 ? 'École Publique de ' + ['Douala','Bafoussam','Ngaoundéré'][i%3] : '',
      feesDue, feesPaid,
      feesStatus: feesPaid === 0 ? 'unpaid' : feesPaid < feesDue ? 'partial' : 'paid',
      status: i % 10 === 0 ? 'pending' : i % 15 === 0 ? 'transfer' : 'active',
      regDate: `2025-0${(i%3)+1}-${10+(i%18)}`,
      matric: 'STU-' + String(1000+i).padStart(4,'0')
    });
  }
  dbSet('students', students);

  // Teachers
  const teachers = [
    {id:uid(), firstName:'Jean-Marc', lastName:'Essomba', subjects:['Mathematics'], classes:['6ème-A','6ème-B','5ème-A'], hoursPerWeek:22, phone:'677 234 567', salary:185000, status:'active', evaluation:'A'},
    {id:uid(), firstName:'Claire', lastName:'Atangana', subjects:['French'], classes:['CM1-A','CM2-A','6ème-A'], hoursPerWeek:24, phone:'699 876 543', salary:185000, status:'active', evaluation:'A'},
    {id:uid(), firstName:'Paul', lastName:'Biyong', subjects:['Sciences'], classes:['5ème-A','4ème-A'], hoursPerWeek:18, phone:'655 432 109', salary:175000, status:'leave', evaluation:'B'},
    {id:uid(), firstName:'Hélène', lastName:'Nyobe', subjects:['English'], classes:['Terminale-A','Première-A'], hoursPerWeek:20, phone:'677 111 222', salary:175000, status:'active', evaluation:'B'},
    {id:uid(), firstName:'Rémi', lastName:'Fouda', subjects:['History/Geography'], classes:['6ème-A','4ème-A'], hoursPerWeek:16, phone:'699 333 444', salary:165000, status:'active', evaluation:'A'},
    {id:uid(), firstName:'Yvonne', lastName:'Mbarga', subjects:['Civic Education'], classes:['CM2-A','CE2-A'], hoursPerWeek:14, phone:'677 555 666', salary:155000, status:'active', evaluation:'B'},
    {id:uid(), firstName:'André', lastName:'Talla', subjects:['Arts'], classes:['CE1-A','CM1-A'], hoursPerWeek:12, phone:'655 777 888', salary:145000, status:'active', evaluation:'A'}
  ];
  dbSet('teachers', teachers);

  // Staff (admin)
  const staff = [
    {id:uid(), firstName:'Alice', lastName:'Mba', role:'Administrator', salary:220000, allowances:35000, deductions:15000, status:'paid'},
    {id:uid(), firstName:'Bruno', lastName:'Ndoumbe', role:'Accountant', salary:195000, allowances:20000, deductions:13000, status:'paid'},
    {id:uid(), firstName:'Isabelle', lastName:'Fokou', role:'Librarian', salary:120000, allowances:10000, deductions:8000, status:'pending'},
    {id:uid(), firstName:'Georges', lastName:'Kamga', role:'Security', salary:80000, allowances:5000, deductions:4000, status:'paid'}
  ];
  dbSet('staff', staff);

  // Grades
  const grades = [];
  const gradeSubjects = ['Mathematics','French','Sciences','History/Geography','English'];
  students.slice(0, 30).forEach(s => {
    gradeSubjects.forEach(sub => {
      const base = 8 + Math.floor(Math.random() * 12);
      grades.push({ id:uid(), studentId:s.id, subject:sub, class:s.class, score:base, type:'Devoir 1', date:'2025-01-10', comment:'' });
      grades.push({ id:uid(), studentId:s.id, subject:sub, class:s.class, score:Math.min(20,base+Math.floor(Math.random()*4)-1), type:'Devoir 2', date:'2025-01-20', comment:'' });
    });
  });
  dbSet('grades', grades);

  // Attendance (current month)
  const attendance = [];
  const today = new Date();
  students.slice(0, 20).forEach(s => {
    for (let d = 1; d <= 22; d++) {
      const rand = Math.random();
      const stat = rand > 0.9 ? 'absent' : rand > 0.8 ? 'late' : 'present';
      attendance.push({ id:uid(), studentId:s.id, class:s.class, date:`2025-01-${String(d).padStart(2,'0')}`, status:stat });
    }
  });
  dbSet('attendance', attendance);

  DB.set('seeded', true);
  DB.set('schoolName', 'École Sainte-Marie de Yaoundé');
  DB.set('adminName', 'Alice Mba');
}

// ─── HELPERS ───────────────────────────────────────────────────
function getStudents() { return dbGet('students'); }
function saveStudents(arr) { return dbSet('students', arr); }

function getTeachers() { return dbGet('teachers'); }
function saveTeachers(arr) { return dbSet('teachers', arr); }

function getStaff() { return dbGet('staff'); }
function saveStaff(arr) { return dbSet('staff', arr); }

function getGrades() { return dbGet('grades'); }
function saveGrades(arr) { return dbSet('grades', arr); }

function getAttendance() { return dbGet('attendance'); }
function saveAttendance(arr) { return dbSet('attendance', arr); }

function getFeePayments() { return dbGet('feePayments'); }
function saveFeePayments(arr) { return dbSet('feePayments', arr); }

function getUniqueClasses() {
  const students = getStudents();
  return [...new Set(students.map(s => s.class))].sort();
}

function getStudentsByClass(cls) {
  return getStudents().filter(s => !cls || s.class === cls);
}

function avgScore(studentId, subject) {
  const grades = getGrades().filter(g => g.studentId === studentId && (!subject || g.subject === subject));
  if (!grades.length) return null;
  return grades.reduce((a,b) => a + b.score, 0) / grades.length;
}

function studentAvgAll(studentId) {
  const subjects = ['Mathematics','French','Sciences','History/Geography','English'];
  const avgs = subjects.map(s => avgScore(studentId, s)).filter(v => v !== null);
  if (!avgs.length) return null;
  return avgs.reduce((a,b) => a+b, 0) / avgs.length;
}

function classAttendanceRate(cls, month) {
  const att = getAttendance().filter(a => !cls || a.class === cls);
  if (!att.length) return 0;
  const present = att.filter(a => a.status === 'present' || a.status === 'late').length;
  return Math.round((present / att.length) * 100);
}

function fmtFCFA(n) { return Number(n||0).toLocaleString() + ' FCFA'; }
