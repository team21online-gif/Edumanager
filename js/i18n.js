const TRANSLATIONS = {
  en: {
    nav_main:'Main', nav_dashboard:'Dashboard', nav_students:'Students',
    nav_attendance:'Attendance', nav_evaluations:'Evaluations', nav_reportcards:'Report Cards',
    nav_finance:'Finance', nav_fees:'Student Fees', nav_staff:'Staff Payments',
    nav_people:'People', nav_teachers:'Teachers', nav_reports:'Monthly Reports',
    role_admin:'Head Administrator', alerts:'Alerts & Notifications',
    dashboard:'Dashboard', students:'Students', attendance:'Class Attendance',
    evaluations:'Evaluations & Grades', reportcards:'Report Cards',
    fees:'Student Fees', staff:'Staff Payments', teachers:'Teachers',
    reports:'Monthly Reports',
    save:'Save', cancel:'Cancel', delete:'Delete', edit:'Edit', add:'Add',
    search:'Search...', export_pdf:'Export PDF', generate_report:'Generate Report',
    print:'Print', register:'Register', record:'Record Payment',
    all_classes:'All Classes', all_status:'All Status',
    active:'Active', pending:'Pending', inactive:'Inactive', transfer:'Transfer',
    paid:'Paid', partial:'Partial', unpaid:'Unpaid',
    male:'Male', female:'Female',
    monday:'Mon', tuesday:'Tue', wednesday:'Wed', thursday:'Thu', friday:'Fri', saturday:'Sat', sunday:'Sun',
    present:'Present', absent:'Absent', late:'Late', holiday:'Holiday',
    excellent:'Excellent', very_good:'Very Good', good:'Good', average:'Average', poor:'Poor',
    student_name:'Student Name', class:'Class', date:'Date', status:'Status',
    guardian:'Guardian', phone:'Phone', amount:'Amount (FCFA)',
    subject:'Subject', score:'Score (/20)', grade:'Grade', comment:'Comment',
    teacher:'Teacher', salary:'Base Salary', allowances:'Allowances',
    deductions:'Deductions', net_pay:'Net Pay',
    total_students:'Total Students', avg_attendance:'Avg Attendance',
    fees_collected:'Fees Collected', teaching_staff:'Teaching Staff',
    school_year:'School Year', report_card:'Report Card',
    academic_avg:'Academic Average', rank:'Rank', conduct:'Conduct',
    jan:'January', feb:'February', mar:'March', apr:'April',
    may:'May', jun:'June', jul:'July', aug:'August',
    sep:'September', oct:'October', nov:'November', dec:'December',
    saved:'Saved successfully!', deleted:'Deleted.', error_required:'Please fill required fields.',
    confirm_delete:'Are you sure you want to delete this record?'
  },
  fr: {
    nav_main:'Principal', nav_dashboard:'Tableau de bord', nav_students:'Élèves',
    nav_attendance:'Présences', nav_evaluations:'Évaluations', nav_reportcards:'Bulletins',
    nav_finance:'Finance', nav_fees:'Frais Scolaires', nav_staff:'Paiements Personnel',
    nav_people:'Personnes', nav_teachers:'Enseignants', nav_reports:'Rapports Mensuels',
    role_admin:'Directeur/Directrice', alerts:'Alertes & Notifications',
    dashboard:'Tableau de bord', students:'Élèves', attendance:'Présences',
    evaluations:'Évaluations', reportcards:'Bulletins', fees:'Frais Scolaires',
    staff:'Paiements Personnel', teachers:'Enseignants', reports:'Rapports Mensuels',
    save:'Enregistrer', cancel:'Annuler', delete:'Supprimer', edit:'Modifier', add:'Ajouter',
    search:'Rechercher...', export_pdf:'Exporter PDF', generate_report:'Générer Rapport',
    print:'Imprimer', register:'Inscrire', record:'Enregistrer Paiement',
    all_classes:'Toutes les classes', all_status:'Tous les statuts',
    active:'Actif', pending:'En attente', inactive:'Inactif', transfer:'Transfert',
    paid:'Payé', partial:'Partiel', unpaid:'Impayé',
    male:'Masculin', female:'Féminin',
    monday:'Lun', tuesday:'Mar', wednesday:'Mer', thursday:'Jeu', friday:'Ven', saturday:'Sam', sunday:'Dim',
    present:'Présent', absent:'Absent', late:'En retard', holiday:'Férié',
    excellent:'Excellent', very_good:'Très Bien', good:'Bien', average:'Assez Bien', poor:'Insuffisant',
    student_name:'Nom de l\'élève', class:'Classe', date:'Date', status:'Statut',
    guardian:'Tuteur', phone:'Téléphone', amount:'Montant (FCFA)',
    subject:'Matière', score:'Note (/20)', grade:'Appréciation', comment:'Commentaire',
    teacher:'Enseignant', salary:'Salaire de base', allowances:'Indemnités',
    deductions:'Retenues', net_pay:'Net à payer',
    total_students:'Total Élèves', avg_attendance:'Moy. Présence',
    fees_collected:'Frais Collectés', teaching_staff:'Personnel Enseignant',
    school_year:'Année Scolaire', report_card:'Bulletin de Notes',
    academic_avg:'Moyenne Générale', rank:'Rang', conduct:'Conduite',
    jan:'Janvier', feb:'Février', mar:'Mars', apr:'Avril',
    may:'Mai', jun:'Juin', jul:'Juillet', aug:'Août',
    sep:'Septembre', oct:'Octobre', nov:'Novembre', dec:'Décembre',
    saved:'Enregistré avec succès!', deleted:'Supprimé.', error_required:'Veuillez remplir les champs obligatoires.',
    confirm_delete:'Êtes-vous sûr de vouloir supprimer cet enregistrement?'
  }
};

let currentLang = localStorage.getItem('lang') || 'en';

function t(key) { return (TRANSLATIONS[currentLang] || TRANSLATIONS.en)[key] || key; }

function setLang(lang, btn) {
  currentLang = lang;
  localStorage.setItem('lang', lang);
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.querySelectorAll('.lang-select-top').forEach(s => s.value = lang);
  applyTranslations();
  if (window.currentSection) renderSection(window.currentSection);
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
}

function gradeLabel(score) {
  if (score >= 18) return currentLang === 'fr' ? 'Excellent' : 'Excellent';
  if (score >= 16) return currentLang === 'fr' ? 'Très Bien' : 'Very Good';
  if (score >= 14) return currentLang === 'fr' ? 'Bien' : 'Good';
  if (score >= 12) return currentLang === 'fr' ? 'Assez Bien' : 'Average';
  if (score >= 10) return currentLang === 'fr' ? 'Passable' : 'Pass';
  return currentLang === 'fr' ? 'Insuffisant' : 'Fail';
}

function gradeBadge(score) {
  if (score >= 14) return 'badge-green';
  if (score >= 10) return 'badge-amber';
  return 'badge-red';
}

function monthName(m) {
  const keys = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  return t(keys[m] || 'jan');
}
