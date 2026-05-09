# 🏫 EduManager Africa — School Management System

A complete, offline-capable web-based school management system designed for African schools. No server, no backend, no database setup required — runs entirely in the browser with data stored locally.

![EduManager Africa](https://img.shields.io/badge/Version-1.0.0-green) ![License](https://img.shields.io/badge/License-MIT-blue) ![Language](https://img.shields.io/badge/Language-EN%20%7C%20FR-orange)

---

## ✨ Features

| Module | Description |
|--------|-------------|
| 📊 **Dashboard** | Overview of all school KPIs, alerts, quick actions |
| 👨‍🎓 **Students** | Full CRUD registration with search, filters, CSV export |
| 📅 **Attendance** | Daily attendance sheets, monthly calendar, summary stats |
| 📝 **Evaluations** | Grade entry per subject/class, rankings, teacher evaluations |
| 📄 **Report Cards** | Auto-generated bilingual bulletins with PDF export |
| 💰 **Student Fees** | Payment recording, status tracking, SMS reminders |
| 💳 **Staff Payments** | Monthly payroll management with PDF export |
| 👩‍🏫 **Teachers** | Teacher profiles, subjects, classes, evaluations |
| 📈 **Monthly Reports** | Full PDF school reports (enrollment, attendance, grades, finance) |

---

## 🚀 Quick Start (GitHub Pages)

### Option 1: Deploy to GitHub Pages (Recommended)

1. **Fork or clone** this repository
2. Go to **Settings → Pages**
3. Set source to **main branch / root folder**
4. Your site is live at `https://yourusername.github.io/edumanager/`

### Option 2: Run Locally

```bash
git clone https://github.com/yourusername/edumanager.git
cd edumanager
# Open index.html in any modern browser
open index.html
```

No npm, no build tools, no installation required.

---

## 🔑 Login

| Field | Value |
|-------|-------|
| School Name | Your school's name |
| Username | `admin` |
| Password | `admin123` |

> Change these in `js/app.js → doLogin()` for production use.

---

## 🌍 Bilingual Support

The system fully supports **English** and **French (Français)**, switchable at login or anytime via the top-right language selector. All UI labels, form fields, PDF outputs, and report cards adapt automatically.

---

## 📄 PDF Generation

All PDF exports use **jsPDF + jsPDF-AutoTable** (loaded via CDN). Exported documents include:

- 📋 Individual student report cards (bulletins)
- 📅 Attendance sheets per class/date
- 💰 Fees status report
- 💳 Monthly payroll sheet
- 📊 Full monthly school report (multi-page)
- 👩‍🏫 Teacher evaluation summary

---

## 💾 Data Storage

All data is stored in **browser localStorage** — no server needed. Data persists between sessions on the same device/browser.

> **Note:** For multi-user or multi-device access, integrate a backend (Firebase, Supabase, etc.). See `js/db.js` for the data layer — all read/write goes through `dbGet()` / `dbSet()`.

---

## 📁 Project Structure

```
edumanager/
├── index.html          # Main app shell
├── css/
│   └── style.css       # Complete stylesheet
├── js/
│   ├── i18n.js         # English/French translations
│   ├── db.js           # Data layer (localStorage) + seed data
│   ├── app.js          # Routing, auth, notifications, helpers
│   ├── dashboard.js    # Dashboard KPIs and charts
│   ├── students.js     # Student registration & management
│   ├── attendance.js   # Daily attendance & calendar
│   ├── evaluations.js  # Grade entry & teacher evals
│   ├── reportcards.js  # Bulletin preview & PDF
│   ├── fees.js         # Fees, staff, teachers, reports modules
│   └── pdf.js          # All PDF generation (jsPDF)
└── README.md
```

---

## 🛠 Customization

### Add your school name
Change the default in `js/db.js`:
```js
DB.set('schoolName', 'Your School Name Here');
```

### Add more classes
Edit the `classes` array in `js/db.js → seedData()` and `js/students.js → renderRegisterForm()`.

### Add more subjects
Edit the `SUBJECTS` array in `js/evaluations.js`.

### Change currency
Replace `FCFA` in `js/db.js → fmtFCFA()`.

---

## 📱 Mobile Responsive

Works on tablets and phones. The sidebar collapses on small screens with a hamburger menu toggle.

---

## 🔒 Production Recommendations

- Add proper authentication (replace the demo password system)
- Use Firebase / Supabase for cloud storage and multi-user access
- Add user role management (admin vs teacher vs accountant)
- Enable HTTPS via GitHub Pages or your hosting provider

---

## 📜 License

MIT License — free to use, modify, and distribute.

---

## 👤 Built For

African school administrators managing registrations, evaluations, fees, and reporting — with **no technical expertise required**.

---

*Built with ❤️ for education in Africa*
