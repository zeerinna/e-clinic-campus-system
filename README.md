# e-Clinic — Campus Clinic Appointment & Queue Management System

Modern web-based appointment scheduling and real-time queue management portal designed for campus health services (**Group 4**).

## 1. Project Overview & Features
* **Role-Based Portal Access (`US-01`):** Dedicated views for **Students**, **Clinic Staff**, and **Doctors**.
* **Online Appointment Booking & Tracking (`US-02`, `US-03`, `US-09`):** Students submit consultation requests by unit/time slot, monitor approval status & staff remarks, and cancel pending requests.
* **Live Queue Display & Staff Operations (`US-04`, `US-05`, `US-06`, `US-10`):** Real-time queue board, request approval with automated queue number generation (`A-001`, `B-001`), check-in/call-next/no-show controls, and emergency priority queue reordering.
* **Doctor Consultation & Workload Summary (`US-07`, `US-08`):** Consultation dashboard for doctors and daily unit workload metrics.

## 2. How to Run Locally & Run CI Tests
1. **Run Web App:** Open `index.html` directly in any modern browser (or use VS Code Live Server).
   * Demo Passcode for all roles (`Student`, `Staff`, `Doctor`): `1234`
2. **Run Automated Tests (Node.js 20+):**
   ```bash
   npm test
   ```

## 3. Team Members & Repository Contributions (Group 4)

| Member Name | Role | Assigned Branch | Key Contributions |
| :--- | :--- | :--- | :--- |
| **Zeerin** | Project Manager & Scrum Master | `main` / `feature/core-system` | Core architecture, emergency priority logic (`US-10`), CI workflow, PR integration |
| **Adeline** | Frontend & UI/UX Developer | `feature/ui-student-booking` | Student booking form UI & live queue display styling (`src/css/ui-adeline.css`) |
| **Favian** | Backend & Auth Engineer | `feature/auth-approval-ux` | Login role helpers & approval confirmation UX (`src/js/ux-favian.js`) |
| **Salwa** | Full-Stack Queue Developer | `feature/queue-controls-ui` | Staff queue action controls & workload tile styling (`src/css/ui-salwa.css`) |
| **Guwend** | Clinical Module & DB Developer | `feature/doctor-cancel-ux` | Doctor consultation summary & cancellation prompt UX (`src/js/ux-guwend.js`) |
| **Aliqa** | Business Analyst & QA Lead | `feature/qa-tests-docs` | Automated unit tests (`tests/eclinic.test.js`) & documentation (`README.md`) |
