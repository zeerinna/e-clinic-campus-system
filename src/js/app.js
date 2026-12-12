// ============================================================================
// KONFIGURASI FIREBASE
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyCwvAdwbHmzaC2RT_pI-761KQ_oXsOYOzY",
  authDomain: "e-clinic-project-4d5a9.firebaseapp.com",
  projectId: "e-clinic-project-4d5a9",
  storageBucket: "e-clinic-project-4d5a9.firebasestorage.app",
  messagingSenderId: "871159585304",
  appId: "1:871159585304:web:c19f57d1612845244a816d"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const appointmentsRef = db.collection("appointments");
const usersRef = db.collection("users");

// ============================================================================
// DATA SEED AWAL & STATE APLIKASI
// ============================================================================
const SESSION_KEY = "eclinic_session_v12";

const DEFAULT_DATA = [
  {
    id: "APT-101",
    queueNumber: "A-001",
    studentName: "Rafi Pratama (001202300011)",
    studentEmail: "rafi.pratama@student.president.ac.id",
    unit: "General Practice",
    date: "2026-12-13",
    slot: "09:00 - 10:00",
    symptoms: "High fever and sore throat since yesterday",
    status: "In Consultation",
    priority: "Normal",
    staffNote: "Proceed to Consultation Room 1",
    createdAt: 1
  },
  {
    id: "APT-102",
    queueNumber: "B-001",
    studentName: "Nadia Kusuma (001202300145)",
    studentEmail: "nadia.kusuma@student.president.ac.id",
    unit: "Dental Clinic",
    date: "2026-12-13",
    slot: "10:00 - 11:00",
    symptoms: "Wisdom tooth discomfort",
    status: "Checked-In",
    priority: "Normal",
    staffNote: "Checked in at reception desk",
    createdAt: 2
  },
  {
    id: "APT-103",
    queueNumber: "-",
    studentName: "Dimas Saputra (001202400204)",
    studentEmail: "dimas.saputra@student.president.ac.id",
    unit: "General Practice",
    date: "2026-12-13",
    slot: "13:00 - 14:00",
    symptoms: "Dizziness and fatigue",
    status: "Pending",
    priority: "Normal",
    staffNote: "Awaiting clinic staff verification",
    createdAt: 3
  }
];

let appointments = [];
let currentUser = JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
let selectedLoginRole = "student";
let studentAuthMode = "signin"; // "signin" | "register"
let liveUnitFilter = "ALL";
let staffStatusFilter = "ALL";

function showEl(el, displayType = "block") {
  if (!el) return;
  el.classList.remove("hidden");
  el.style.display = displayType;
}

function hideEl(el) {
  if (!el) return;
  el.style.display = "none";
}

function getTodayDateString() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().split("T")[0];
}

// ============================================================================
// REAL-TIME SYNC FIRESTORE
// ============================================================================
async function syncItemToFirestore(item) {
  try {
    await appointmentsRef.doc(item.id).set({
      ...item,
      createdAt: item.createdAt || Date.now()
    });
  } catch (err) {
    console.error("Gagal menyimpan ke Firestore:", err);
    alert("Failed to sync with database. Please ensure you are signed in properly.");
  }
}

appointmentsRef.orderBy("createdAt", "asc").onSnapshot(async snapshot => {
  if (snapshot.empty && auth.currentUser) {
    for (const seed of DEFAULT_DATA) {
      await appointmentsRef.doc(seed.id).set(seed);
    }
    return;
  }
  appointments = snapshot.docs.map(doc => doc.data());
  renderAll();
}, err => {
  console.error("Firestore Realtime Error:", err);
});

function saveSession() {
  if (currentUser) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

function badgeClass(status) {
  return "badge badge-" + status.toLowerCase().replace(/\s+/g, "-");
}

function generateEmergencyQueueCode(list) {
  const count = list.filter(a => a.queueNumber && a.queueNumber.startsWith("E-")).length + 1;
  return "E-" + String(count).padStart(3, "0");
}

function sortEmergencyFirst(list) {
  return [...list].sort((a, b) => {
    if (a.priority === "Emergency" && b.priority !== "Emergency") return -1;
    if (a.priority !== "Emergency" && b.priority === "Emergency") return 1;
    return 0;
  });
}

// ============================================================================
// VIEW SWITCHING (PUBLIC LANDING / UNIFIED LOGIN / ROLE DASHBOARD)
// ============================================================================
function showMainScreen(screen) {
  const publicView = document.getElementById("publicLandingView");
  const loginView = document.getElementById("unifiedLoginView");
  const dashView = document.getElementById("roleDashboardView");

  hideEl(publicView);
  hideEl(loginView);
  hideEl(dashView);

  if (screen === "login") {
    showEl(loginView, "block");
  } else if (screen === "dashboard" && currentUser) {
    showEl(dashView, "block");
    ["student", "staff", "doctor"].forEach(r => {
      const panel = document.getElementById(`${r}Dashboard`);
      if (currentUser.role === r) showEl(panel, "block");
      else hideEl(panel);
    });
  } else {
    showEl(publicView, "block");
  }

  syncNavSession();
  renderAll();
}

function syncNavSession() {
  const sessionBar = document.getElementById("userSessionBar");
  const navLoginBtn = document.getElementById("navLoginBtn");
  const userLabel = document.getElementById("currentUserLabel");

  if (currentUser) {
    showEl(sessionBar, "flex");
    hideEl(navLoginBtn);
    const roleTag = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
    userLabel.textContent = `${roleTag} • ${currentUser.name}`;
  } else {
    hideEl(sessionBar);
    showEl(navLoginBtn, "inline-flex");
  }
}

document.querySelectorAll("[data-nav-target]").forEach(link => {
  link.addEventListener("click", e => {
    const targetKey = link.dataset.navTarget;
    document.querySelectorAll(".nav-tab").forEach(t => {
      t.classList.toggle("active", t.dataset.navTarget === targetKey);
    });

    showMainScreen("public");

    const sectionMap = {
      home: "homeSection",
      department: "departmentSection",
      livequeue: "liveQueueSection",
      about: "aboutSection"
    };
    const sec = document.getElementById(sectionMap[targetKey]);
    if (sec) {
      e.preventDefault();
      sec.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

document.getElementById("navLoginBtn").addEventListener("click", () => {
  showMainScreen("login");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("heroLoginCta").addEventListener("click", () => {
  if (currentUser) {
    showMainScreen("dashboard");
  } else {
    showMainScreen("login");
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("backToHomeBtn").addEventListener("click", () => {
  showMainScreen("public");
});

document.getElementById("dashboardBtn").addEventListener("click", () => {
  showMainScreen("dashboard");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  try {
    await auth.signOut();
  } catch (_) {}
  currentUser = null;
  saveSession();
  showMainScreen("public");
});

// ============================================================================
// UNIFIED ROLE SELECTOR, SIGN IN, REGISTER STUDENT & FORGOT PASSWORD
// ============================================================================
const ROLE_META = {
  student: {
    label: "Student Email",
    placeholder: "name@student.president.ac.id",
    button: "Sign In as Student →"
  },
  staff: {
    label: "Staff Email",
    placeholder: "staff@president.ac.id",
    button: "Sign In as Staff →"
  },
  doctor: {
    label: "Doctor Email",
    placeholder: "doctor@president.ac.id",
    button: "Sign In as Doctor →"
  }
};

function updateAuthFormUI() {
  const modeBar = document.getElementById("studentAuthModeBar");
  const signInForm = document.getElementById("unifiedSignInForm");
  const registerForm = document.getElementById("studentRegisterForm");
  const forgotBtn = document.getElementById("forgotPasswordBtn");
  const titleEl = document.getElementById("authPortalTitle");

  if (selectedLoginRole === "student") {
    showEl(modeBar, "flex");
    showEl(forgotBtn, "inline-block");
    if (studentAuthMode === "register") {
      hideEl(signInForm);
      showEl(registerForm, "grid");
      titleEl.textContent = "Create Student Account";
    } else {
      showEl(signInForm, "grid");
      hideEl(registerForm);
      titleEl.textContent = "Sign In to e-Clinic";
    }
  } else {
    studentAuthMode = "signin";
    hideEl(modeBar);
    hideEl(forgotBtn);
    showEl(signInForm, "grid");
    hideEl(registerForm);
    titleEl.textContent = "Sign In to e-Clinic";
  }
}

document.getElementById("modeSignInBtn").addEventListener("click", () => {
  studentAuthMode = "signin";
  document.getElementById("modeSignInBtn").className = "btn btn-pill btn-primary btn-xs";
  document.getElementById("modeRegisterBtn").className = "btn btn-pill btn-soft btn-xs";
  updateAuthFormUI();
});

document.getElementById("modeRegisterBtn").addEventListener("click", () => {
  studentAuthMode = "register";
  document.getElementById("modeRegisterBtn").className = "btn btn-pill btn-primary btn-xs";
  document.getElementById("modeSignInBtn").className = "btn btn-pill btn-soft btn-xs";
  updateAuthFormUI();
});

document.querySelectorAll("[data-login-role]").forEach(btn => {
  btn.addEventListener("click", () => {
    selectedLoginRole = btn.dataset.loginRole;
    document.querySelectorAll("[data-login-role]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const meta = ROLE_META[selectedLoginRole];
    document.getElementById("loginEmailLabel").textContent = meta.label;
    document.getElementById("loginEmailInput").placeholder = meta.placeholder;
    document.getElementById("loginSubmitBtn").textContent = meta.button;
    updateAuthFormUI();
  });
});

// REGISTER STUDENT BARU KE FIREBASE AUTH + FIRESTORE
document.getElementById("studentRegisterForm").addEventListener("submit", async e => {
  e.preventDefault();
  const name = document.getElementById("regNameInput").value.trim();
  const campusId = document.getElementById("regNimInput").value.trim();
  const email = document.getElementById("regEmailInput").value.trim().toLowerCase();
  const password = document.getElementById("regPassInput").value;

  if (!email.endsWith("@student.president.ac.id")) {
    alert("Please use your official campus email (@student.president.ac.id).");
    return;
  }

  const regBtn = document.getElementById("regSubmitBtn");
  regBtn.disabled = true;
  regBtn.textContent = "Creating account...";

  try {
    const cred = await auth.createUserWithEmailAndPassword(email, password);
    await cred.user.updateProfile({ displayName: name });

    const profile = {
      uid: cred.user.uid,
      role: "student",
      name,
      email,
      campusId,
      createdAt: Date.now()
    };
    await usersRef.doc(cred.user.uid).set(profile);

    currentUser = profile;
    saveSession();
    e.target.reset();
    showMainScreen("dashboard");
  } catch (err) {
    alert("Registration failed: " + err.message);
  } finally {
    regBtn.disabled = false;
    regBtn.textContent = "Register & Enter Student Portal →";
  }
});

// SIGN IN RESMI MELALUI FIREBASE AUTH UNTUK SEMUA ROLE (STUDENT, STAFF, DOCTOR)
document.getElementById("unifiedSignInForm").addEventListener("submit", async e => {
  e.preventDefault();
  const email = document.getElementById("loginEmailInput").value.trim().toLowerCase();
  const password = document.getElementById("loginPassInput").value;

  if (selectedLoginRole === "staff" && email !== "staff@president.ac.id") {
    alert("Invalid Staff email address.");
    return;
  }
  if (selectedLoginRole === "doctor" && email !== "doctor@president.ac.id") {
    alert("Invalid Doctor email address.");
    return;
  }
  if (selectedLoginRole === "student" && !email.endsWith("@student.president.ac.id")) {
    alert("Students must sign in with @student.president.ac.id email.");
    return;
  }

  const submitBtn = document.getElementById("loginSubmitBtn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Signing in...";

  try {
    const cred = await auth.signInWithEmailAndPassword(email, password);

    if (selectedLoginRole === "staff") {
      currentUser = {
        uid: cred.user.uid,
        role: "staff",
        name: "Clinic Admin Staff",
        email,
        campusId: "STF-001"
      };
    } else if (selectedLoginRole === "doctor") {
      currentUser = {
        uid: cred.user.uid,
        role: "doctor",
        name: "Dr. Hendra Wijaya",
        email,
        campusId: "DOC-001"
      };
    } else {
      const userDoc = await usersRef.doc(cred.user.uid).get();
      currentUser = userDoc.exists ? userDoc.data() : {
        uid: cred.user.uid,
        role: "student",
        name: cred.user.displayName || email.split("@")[0],
        email,
        campusId: ""
      };
    }

    saveSession();
    e.target.reset();
    showMainScreen("dashboard");
  } catch (err) {
    alert("Sign in failed: " + err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = ROLE_META[selectedLoginRole].button;
  }
});

// FORGOT PASSWORD (KIRIM EMAIL RESET PASSWORD DARI FIREBASE)
document.getElementById("forgotPasswordBtn").addEventListener("click", async () => {
  const currentTypedEmail = document.getElementById("loginEmailInput").value.trim();
  const email = prompt("Enter your registered student email to receive a password reset link:", currentTypedEmail);
  if (!email) return;

  try {
    await auth.sendPasswordResetEmail(email.trim().toLowerCase());
    alert("Password reset email sent! Please check your inbox (and Spam folder).");
  } catch (err) {
    alert("Could not send reset email: " + err.message);
  }
});

// ============================================================================
// RENDERING: LIVE QUEUE BOARD & HERO COUNTERS
// ============================================================================
document.querySelectorAll(".filter-chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    liveUnitFilter = chip.dataset.unitFilter;
    renderLiveBoard();
  });
});

function renderLiveBoard() {
  const summary = EClinicCore.computeWorkloadSummary(appointments);
  const heroActive = document.getElementById("heroActiveCount");
  const heroCompleted = document.getElementById("heroCompletedCount");
  if (heroActive) heroActive.textContent = summary.activeQueue;
  if (heroCompleted) heroCompleted.textContent = summary.completed;

  const grid = document.getElementById("liveQueueGrid");
  if (!grid) return;

  let active = appointments.filter(a => ["Approved", "Checked-In", "In Consultation"].includes(a.status));
  if (liveUnitFilter !== "ALL") {
    if (liveUnitFilter === "Mental Counseling" || liveUnitFilter === "Student Counseling") {
      active = active.filter(a => a.unit === "Mental Counseling" || a.unit === "Student Counseling");
    } else {
      active = active.filter(a => a.unit === liveUnitFilter);
    }
  }
  active = sortEmergencyFirst(active);

  if (active.length === 0) {
    grid.innerHTML = `<div class="queue-box"><p class="muted">No active queue numbers currently called for this unit.</p></div>`;
    return;
  }

  grid.innerHTML = active.map(a => `
    <div class="queue-box" style="${a.priority === "Emergency" ? "border-color: rgba(220,38,38,0.45); background: rgba(254,242,242,0.75);" : ""}">
      <div class="queue-num">
        ${a.queueNumber}
        ${a.priority === "Emergency" ? `<span class="priority-tag">URGENT</span>` : ""}
      </div>
      <div style="margin-top:0.15rem; font-size:0.84rem;"><strong>${a.unit}</strong></div>
      <div style="font-size:0.78rem; margin: 0.2rem 0 0.4rem; color:#475569;">${a.studentName}</div>
      <span class="${badgeClass(a.status)}">${a.status}</span>
    </div>
  `).join("");
}

// ============================================================================
// RENDERING: STUDENT, STAFF & DOCTOR DASHBOARDS
// ============================================================================
function renderStudentPortal() {
  if (!currentUser || currentUser.role !== "student") return;
  const list = document.getElementById("studentAppointmentsList");
  if (!list) return;

  const mine = appointments.filter(a =>
    (a.studentEmail && a.studentEmail === currentUser.email) ||
    a.studentName.toLowerCase().includes(currentUser.name.toLowerCase())
  );
  if (mine.length === 0) {
    list.innerHTML = `<p class="muted">No appointment requests yet.</p>`;
    return;
  }
  list.innerHTML = mine.map(a => {
    const isCompleted = a.status === "Completed";
    return `
      <div class="item-box" style="${a.priority === "Emergency" ? "border-color: rgba(220,38,38,0.45); background: rgba(254,242,242,0.72);" : ""}">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
          <strong style="font-size:0.84rem;">
            ${a.unit} (${a.date} | ${a.slot})
            ${a.priority === "Emergency" ? `<span class="priority-tag">URGENT</span>` : ""}
          </strong>
          <span class="${badgeClass(a.status)}">${a.status}</span>
        </div>
        <p style="font-size:0.78rem; margin:0.3rem 0;">Queue: <strong class="mono-num">${a.queueNumber}</strong></p>
        ${isCompleted
          ? `<div style="margin-top:0.35rem; padding:0.5rem 0.65rem; border-radius:0.6rem; background:rgba(16,185,129,0.1); border:1px solid rgba(16,185,129,0.28); font-size:0.78rem; color:#065f46;">
               <strong>🩺 Doctor's Note & Prescription:</strong><br/>${a.staffNote}
             </div>`
          : `<p style="font-size:0.76rem; color:#475569;">Note: ${a.staffNote}</p>`
        }
        ${a.status === "Pending" ? `<button type="button" class="btn btn-danger btn-xs" style="margin-top:0.45rem;" onclick="handleStudentCancel('${a.id}')">Cancel Request</button>` : ""}
      </div>
    `;
  }).join("");
}

document.getElementById("bookingForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (!currentUser || currentUser.role !== "student") return;

  const selectedUnit = document.getElementById("clinicUnit").value;
  const selectedDate = document.getElementById("visitDate").value;
  const selectedSlot = document.getElementById("timeSlot").value;
  const isEmergency = selectedUnit === "Emergency Triage";

  const hasDuplicate = appointments.some(a =>
    a.studentEmail === currentUser.email &&
    a.date === selectedDate &&
    a.slot === selectedSlot &&
    ["Pending", "Approved", "Checked-In", "In Consultation"].includes(a.status)
  );
  if (hasDuplicate) {
    alert("You already have an active appointment request for this date and time slot.");
    return;
  }

  const displayName = currentUser.campusId
    ? `${currentUser.name} (${currentUser.campusId})`
    : currentUser.name;

  const updatedList = EClinicCore.createAppointment(appointments, {
    studentName: displayName,
    unit: selectedUnit,
    date: selectedDate,
    slot: selectedSlot,
    symptoms: document.getElementById("symptomsInput").value
  });

  const created = updatedList[updatedList.length - 1];
  created.studentEmail = currentUser.email;
  created.createdAt = Date.now();

  if (isEmergency) {
    created.priority = "Emergency";
    created.status = "Checked-In";
    created.queueNumber = generateEmergencyQueueCode(updatedList);
    created.staffNote = "EMERGENCY TRIAGE — Fast-track priority assigned automatically";
  }

  e.target.reset();
  const today = getTodayDateString();
  const visitDateEl = document.getElementById("visitDate");
  visitDateEl.value = today;
  visitDateEl.min = today;

  await syncItemToFirestore(created);
});

document.querySelectorAll(".staff-filter-chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".staff-filter-chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    staffStatusFilter = chip.dataset.staffFilter;
    renderStaffPortal();
  });
});

function renderStaffPortal() {
  if (!currentUser || currentUser.role !== "staff") return;
  const stats = EClinicCore.computeWorkloadSummary(appointments);
  document.getElementById("workloadStats").innerHTML = `
    <div class="stat-tile"><div class="stat-val">${stats.total}</div><div class="muted">Total</div></div>
    <div class="stat-tile"><div class="stat-val">${stats.pending}</div><div class="muted">Pending</div></div>
    <div class="stat-tile"><div class="stat-val">${stats.activeQueue}</div><div class="muted">Active</div></div>
    <div class="stat-tile"><div class="stat-val">${stats.completed}</div><div class="muted">Completed</div></div>
  `;

  let filtered = appointments;
  if (staffStatusFilter === "Pending") {
    filtered = appointments.filter(a => a.status === "Pending");
  } else if (staffStatusFilter === "ACTIVE") {
    filtered = appointments.filter(a => ["Approved", "Checked-In", "In Consultation"].includes(a.status));
  } else if (staffStatusFilter === "Completed") {
    filtered = appointments.filter(a => a.status === "Completed");
  }
  filtered = sortEmergencyFirst(filtered);

  const tbody = document.getElementById("staffTableBody");
  if (!tbody) return;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="muted">No records match this filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(a => `
    <tr>
      <td><strong class="mono-num">${a.queueNumber}</strong> ${a.priority === "Emergency" ? `<span class="priority-tag">URGENT</span>` : ""}</td>
      <td>${a.studentName}</td>
      <td>${a.unit}<br><small class="muted">${a.date} (${a.slot})</small></td>
      <td>${a.symptoms}</td>
      <td><span class="${badgeClass(a.status)}">${a.status}</span></td>
      <td>
        <div class="action-group">
          ${a.status === "Pending" ? `
            <button type="button" class="btn btn-success btn-xs" onclick="handleApprove('${a.id}')">Approve</button>
            <button type="button" class="btn btn-danger btn-xs" onclick="handleReject('${a.id}')">Reject</button>
          ` : ""}
          ${a.status === "Approved" ? `<button type="button" class="btn btn-primary btn-xs" onclick="handleStatus('${a.id}', 'Checked-In')">Check-In</button>` : ""}
          ${a.status === "Checked-In" ? `<button type="button" class="btn btn-primary btn-xs" onclick="handleStatus('${a.id}', 'In Consultation')">Call Next</button>` : ""}
          ${["Approved", "Checked-In"].includes(a.status) ? `
            <button type="button" class="btn btn-warn btn-xs" onclick="handleStatus('${a.id}', 'No-Show')">No-Show</button>
            ${a.priority !== "Emergency" ? `<button type="button" class="btn btn-danger btn-xs" onclick="handleEmergency('${a.id}')">Emergency</button>` : ""}
          ` : ""}
        </div>
      </td>
    </tr>
  `).join("");
}

function renderDoctorPortal() {
  if (!currentUser || currentUser.role !== "doctor") return;
  const list = document.getElementById("doctorPatientList");
  if (!list) return;

  let queue = appointments.filter(a =>
    ["Approved", "Checked-In", "In Consultation", "Completed"].includes(a.status)
  );
  queue = sortEmergencyFirst(queue);

  if (queue.length === 0) {
    list.innerHTML = `<p class="muted">No active patients in queue.</p>`;
    return;
  }

  list.innerHTML = queue.map(a => `
    <div class="item-box" style="${a.priority === "Emergency" ? "border-color: rgba(220,38,38,0.45); background: rgba(254,242,242,0.72);" : ""}">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
        <strong style="font-size:0.84rem;">
          <span class="mono-num">[${a.queueNumber}]</span> ${a.studentName} — ${a.unit}
          ${a.priority === "Emergency" ? `<span class="priority-tag">URGENT</span>` : ""}
        </strong>
        <span class="${badgeClass(a.status)}">${a.status}</span>
      </div>
      <p style="font-size:0.8rem; margin:0.35rem 0;">${window.GuwendUX.formatConsultationSummary(a.symptoms)}</p>
      <p style="font-size:0.74rem; color:#64748b; margin-bottom:0.45rem;">Slot: ${a.date} (${a.slot}) • ${a.staffNote}</p>
      <div class="action-group">
        ${["Approved", "Checked-In"].includes(a.status) ? `
          <button type="button" class="btn btn-primary btn-xs" onclick="handleStatus('${a.id}', 'In Consultation', 'Doctor started consultation')">Start Consultation</button>
        ` : ""}
        ${a.status !== "Completed" ? `
          <button type="button" class="btn btn-success btn-xs" onclick="handleDoctorComplete('${a.id}')">Mark Completed</button>
        ` : ""}
      </div>
    </div>
  `).join("");
}

function renderAll() {
  renderLiveBoard();
  renderStudentPortal();
  renderStaffPortal();
  renderDoctorPortal();
}

// ============================================================================
// GLOBAL ACTION HANDLERS
// ============================================================================
window.handleApprove = async id => {
  const item = appointments.find(a => a.id === id);
  if (!window.FavianUX.confirmApprovalAction("Approval", item.studentName)) return;
  const updatedList = EClinicCore.approveAppointment(appointments, id);
  const updatedItem = updatedList.find(a => a.id === id);
  await syncItemToFirestore(updatedItem);
};

window.handleReject = async id => {
  const reason = prompt("Enter rejection note for student:", "Selected time slot is full");
  if (reason === null) return;
  const updatedList = EClinicCore.updateQueueStatus(appointments, id, "Rejected", reason);
  const updatedItem = updatedList.find(a => a.id === id);
  await syncItemToFirestore(updatedItem);
};

window.handleStatus = async (id, status, note = null) => {
  const updatedList = EClinicCore.updateQueueStatus(appointments, id, status, note);
  const updatedItem = updatedList.find(a => a.id === id);
  await syncItemToFirestore(updatedItem);
};

window.handleDoctorComplete = async id => {
  const item = appointments.find(a => a.id === id);
  const diagnosisNote = prompt(
    `Enter optional diagnosis / prescription note for ${item ? item.studentName : "patient"}:`,
    "Rest 2 days, Paracetamol 3x500mg after meals."
  );
  if (diagnosisNote === null) return;
  const finalNote = diagnosisNote.trim() || "Consultation completed by Physician.";
  const updatedList = EClinicCore.updateQueueStatus(appointments, id, "Completed", finalNote);
  const updatedItem = updatedList.find(a => a.id === id);
  await syncItemToFirestore(updatedItem);
};

window.handleEmergency = async id => {
  const reason = prompt("Enter mandatory emergency priority audit reason:", "Acute clinical symptoms");
  if (!reason) return;
  const updatedList = EClinicCore.prioritizeEmergency(appointments, id, reason);
  const updatedItem = updatedList.find(a => a.id === id);
  await syncItemToFirestore(updatedItem);
};

window.handleStudentCancel = async id => {
  const reason = window.GuwendUX.promptCancellationReason();
  if (reason === null) return;
  const updatedList = EClinicCore.cancelPendingAppointment(appointments, id, reason);
  const updatedItem = updatedList.find(a => a.id === id);
  await syncItemToFirestore(updatedItem);
};

// Initial boot
const todayStr = getTodayDateString();
const visitDateInput = document.getElementById("visitDate");
if (visitDateInput) {
  visitDateInput.value = todayStr;
  visitDateInput.min = todayStr;
}
updateAuthFormUI();
showMainScreen(currentUser ? "dashboard" : "public");