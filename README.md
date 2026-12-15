## 🏥 e-Clinic | President University Campus Health Portal

**e-Clinic** is a web-based outpatient appointment scheduling, real-time queue telemetry, and clinical workflow management system designed for the **President University Campus Clinic** at Jababeka Education Park. It streamlines communication between students, clinic administrative staff, and campus physicians through role-based dashboards and live database synchronization.

---

## A. Key Features

### 1. Public Landing & Real-Time Queue Board
* **Live Clinic Queue Board:** Real-time queue telemetry powered by Cloud Firestore (`onSnapshot`), updating active queue numbers without requiring page refreshes.
* **Department Filter & Emergency Priority Highlighting:** Filter active queues by clinical unit (*General Practice*, *Dental Clinic*, *Student Counseling*, *Emergency Triage*) with visual badges for urgent cases.
* **Campus Clinic Overview:** Displays operating hours, department specialties, campus wellness center location, and emergency contact details.

### 2. Role-Based Authentication (Firebase Auth)
* **Student Self-Registration & Sign In:** Students register and sign in using their official `@student.president.ac.id` email, complete with password reset functionality (*Forgot Password*).
* **Pre-Registered Staff & Doctor Accounts:** Dedicated access controls for `staff@president.ac.id` and `doctor@president.ac.id` backed by Firebase Authentication and Firestore Security Rules.

### 3. Student Portal
* **Online Appointment Booking:** Schedule visits across General Practice, Dental Clinic, Student Counseling, or fast-track Emergency Triage.
* **Smart Validation:** Automatically prevents past-date selection and blocks duplicate active bookings on the same date and time slot.
* **Live Status & Doctor's Note Tracking:** Track approval status, assigned queue number, and view physician diagnosis or prescription notes once consultations are completed.

### 4. Clinic Staff Dashboard
* **Daily Workload Analytics:** Instant summary tiles showing Total, Pending, Active, and Completed appointments.
* **Queue Lifecycle Management:** Approve or reject incoming requests, generate sequential queue numbers (`A-001`, `B-001`, `C-001`), process patient check-ins, mark no-shows, and escalate urgent cases to Emergency Priority (`E-001`).

### 5. Doctor Consultation Console
* **Prioritized Patient Queue:** Automatically sorts Emergency Triage cases to the top of the consultation list.
* **Consultation & Prescription Notes:** Start consultations and attach medical recommendations or prescription notes upon completion, immediately visible on the student's portal.

---

## B. Tech Stack

* **Frontend:** HTML5, CSS3 (Custom Glassmorphism UI & Responsive Grid), Vanilla JavaScript (ES6+)
* **Typography & Styling:** Google Fonts (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`)
* **Backend-as-a-Service (BaaS):** Firebase v10.14.1 (Compat SDK)
  * **Firebase Authentication:** Email/Password authentication & password recovery
  * **Cloud Firestore:** Real-time NoSQL database for `appointments` and `users` collections
* **Deployment & CI/CD:** GitHub + Vercel (Automatic deployments on push to `main`)

---

## C. Project Structure

```text
e-clinic-campus/
├── index.html                  # Main entry point (Landing, Auth View, & Role Dashboards)
├── README.md                   # Project documentation
├── tests/
│   └── eclinic.test.js         # Automated unit tests
└── src/
    ├── css/
    │   ├── main.css            # Core layout, variables, glassmorphism cards & responsive rules
    │   ├── ui-adeline.css      # Authentication portal & landing page component styles
    │   └── ui-salwa.css        # Dashboard queue cards, status badges & table styles
    └── js/
        ├── core.js             # Business logic, queue code generators & workload calculators
        ├── ux-favian.js        # Staff approval confirmation helpers
        ├── ux-guwend.js        # Consultation summary formatters & cancellation prompts
        └── app.js              # Firebase integration, real-time listeners & DOM rendering
```

---

## D. Getting Started & Setup Guide

### 1. Clone the Repository
```bash
git clone https://github.com/zeerinna/e-clinic-campus-system.git
cd e-clinic-campus-system
```

### 2. Firebase Configuration
1. Create or open your project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Under **Authentication → Users**, pre-register the administrative accounts:
   * `staff@president.ac.id`
   * `doctor@president.ac.id`
4. Enable **Cloud Firestore** and configure security rules to require authenticated access (`request.auth != null`).
5. Add your local and production domains (e.g., `localhost`, `your-app.vercel.app`) under **Authentication → Settings → Authorized domains**.

### 3. Run Locally
Because the project uses vanilla HTML/CSS/JS with Firebase CDN SDKs, no build step is required:
* Open `index.html` directly using **VS Code Live Server**, or run a simple local server:
  ```bash
  npx serve .
  ```

---

## E. Demo Credentials & Testing Workflow

| Role | Email | Registration / Access Method |
| :--- | :--- | :--- |
| **Student** | `*@student.president.ac.id` | Self-register via **Create Student Account** on the Login page |
| **Staff** | `staff@president.ac.id` | Pre-registered in Firebase Authentication |
| **Doctor** | `doctor@president.ac.id` | Pre-registered in Firebase Authentication |

### End-to-End Test Flow
1. **Student** registers/signs in and submits an appointment request.
2. **Staff** signs in, approves the request (generating a queue number), and marks the patient as **Checked-In**.
3. **Doctor** signs in, starts the consultation, and clicks **Mark Completed** while entering a brief prescription/diagnosis note.
4. **Student** views **My Appointments** to read the doctor's completed medical note.

---

## F. Team Members & Contributions

Built by **President University** Information Systems / Computing Students:

| Member Name | Role | Assigned Branch | Key Contributions |
| :--- | :--- | :--- | :--- |
| **Zeerin** | Project Manager & Scrum Master | `main` / `feature/core-system` | Core architecture, emergency priority logic (`US-10`), CI workflow, PR integration |
| **Adeline** | Frontend & UI/UX Developer | `feature/ui-student-booking` | Student booking form UI & live queue display styling (`src/css/ui-adeline.css`) |
| **Favian** | Backend & Auth Engineer | `feature/auth-approval-ux` | Login role helpers & approval confirmation UX (`src/js/ux-favian.js`) |
| **Salwa** | Full-Stack Queue Developer | `feature/queue-controls-ui` | Staff queue action controls & workload tile styling (`src/css/ui-salwa.css`) |
| **Guwend** | Clinical Module & DB Developer | `feature/doctor-cancel-ux` | Doctor consultation summary & cancellation prompt UX (`src/js/ux-guwend.js`) |
| **Aliqa** | Business Analyst & QA Lead | `feature/qa-tests-docs` | Automated unit tests (`tests/eclinic.test.js`) & documentation (`README.md`) |

---

## 11. License

This project was developed for academic and campus healthcare system demonstration purposes at **President University**.

<!-- Deployment check TC-232 -->
