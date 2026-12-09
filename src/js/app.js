// Browser UI Controller for e-Clinic Campus Clinic System

const STORAGE_KEY = "eclinic_appointments_v2";

const DEFAULT_DATA = [
  {
    id: "APT-101",
    queueNumber: "A-001",
    studentName: "Rafi Pratama (23019011)",
    unit: "General Practice",
    date: "2026-12-09",
    slot: "09:00 - 10:00",
    symptoms: "High fever and sore throat since yesterday",
    status: "In Consultation",
    priority: "Normal",
    staffNote: "Proceed to Room 1 (Dr. Hendra)"
  },
  {
    id: "APT-102",
    queueNumber: "B-001",
    studentName: "Nadia Kusuma (23019145)",
    unit: "Dental Clinic",
    date: "2026-12-09",
    slot: "10:00 - 11:00",
    symptoms: "Wisdom tooth pain",
    status: "Checked-In",
    priority: "Normal",
    staffNote: "Checked in at reception desk"
  },
  {
    id: "APT-103",
    queueNumber: "-",
    studentName: "Dimas Saputra (23019204)",
    unit: "General Practice",
    date: "2026-12-09",
    slot: "13:00 - 14:00",
    symptoms: "Dizziness and fatigue",
    status: "Pending",
    priority: "Normal",
    staffNote: "Awaiting clinic staff verification"
  }
];

let appointments = JSON.parse(localStorage.getItem(STORAGE_KEY)) || DEFAULT_DATA;
let currentUser = null;

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
  renderAll();
}

function badgeClass(status) {
  return "badge badge-" + status.toLowerCase().replace(/\s+/g, "-");
}

function renderLiveBoard() {
  const grid = document.getElementById("liveQueueGrid");
  const active = appointments.filter(a => ["Approved", "Checked-In", "In Consultation"].includes(a.status));
  if (active.length === 0) {
    grid.innerHTML = `<div class="queue-box"><p class="muted">No active queue numbers currently called.</p></div>`;
    return;
  }
  grid.innerHTML = active.map(a => `
    <div class="queue-box">
      <div class="queue-num">${a.queueNumber} ${a.priority === "Emergency" ? "🚨" : ""}</div>
      <div><strong>${a.unit}</strong></div>
      <div style="font-size:0.85rem; margin: 0.25rem 0;">${a.studentName}</div>
      <span class="${badgeClass(a.status)}">${a.status}</span>
    </div>
  `).join("");
}

function renderStudentPortal() {
  if (!currentUser || currentUser.role !== "student") return;
  const list = document.getElementById("studentAppointmentsList");
  const mine = appointments.filter(a => a.studentName.toLowerCase().includes(currentUser.name.toLowerCase()));
  if (mine.length === 0) {
    list.innerHTML = `<p class="muted">You have no appointment requests yet. Submit one on the left.</p>`;
    return;
  }
  list.innerHTML = mine.map(a => `
    <div class="item-box">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong>${a.unit} (${a.date} | ${a.slot})</strong>
        <span class="${badgeClass(a.status)}">${a.status}</span>
      </div>
      <p style="font-size:0.86rem; margin:0.35rem 0;">Queue Number: <strong>${a.queueNumber}</strong></p>
      <p style="font-size:0.84rem; color:#475569;">Staff Note: ${a.staffNote}</p>
      ${a.status === "Pending" ? `<button class="btn btn-danger btn-sm" style="margin-top:0.5rem;" onclick="handleStudentCancel('${a.id}')">Cancel Pending Request</button>` : ""}
    </div>
  `).join("");
}

function renderStaffPortal() {
  if (!currentUser || currentUser.role !== "staff") return;
  const stats = EClinicCore.computeWorkloadSummary(appointments);
  document.getElementById("workloadStats").innerHTML = `
    <div class="stat-tile"><div class="stat-val">${stats.total}</div><div>Total Requests</div></div>
    <div class="stat-tile"><div class="stat-val">${stats.pending}</div><div>Pending Review</div></div>
    <div class="stat-tile"><div class="stat-val">${stats.activeQueue}</div><div>Active Queue</div></div>
    <div class="stat-tile"><div class="stat-val">${stats.completed}</div><div>Completed Today</div></div>
  `;

  const tbody = document.getElementById("staffTableBody");
  tbody.innerHTML = appointments.map(a => `
    <tr>
      <td><strong>${a.queueNumber}</strong> ${a.priority === "Emergency" ? "🚨" : ""}</td>
      <td>${a.studentName}</td>
      <td>${a.unit}<br><small>${a.date} (${a.slot})</small></td>
      <td>${a.symptoms}</td>
      <td><span class="${badgeClass(a.status)}">${a.status}</span></td>
      <td>
        <div class="action-group">
          ${a.status === "Pending" ? `
            <button class="btn btn-success btn-sm" onclick="handleApprove('${a.id}')">Approve</button>
            <button class="btn btn-danger btn-sm" onclick="handleReject('${a.id}')">Reject</button>
          ` : ""}
          ${a.status === "Approved" ? `<button class="btn btn-primary btn-sm" onclick="handleStatus('${a.id}', 'Checked-In')">Check-In</button>` : ""}
          ${a.status === "Checked-In" ? `<button class="btn btn-primary btn-sm" onclick="handleStatus('${a.id}', 'In Consultation')">Call Next</button>` : ""}
          ${["Approved", "Checked-In"].includes(a.status) ? `
            <button class="btn btn-warn btn-sm" onclick="handleStatus('${a.id}', 'No-Show')">No-Show</button>
            <button class="btn btn-danger btn-sm" onclick="handleEmergency('${a.id}')">Emergency</button>
          ` : ""}
        </div>
      </td>
    </tr>
  `).join("");
}

function renderDoctorPortal() {
  if (!currentUser || currentUser.role !== "doctor") return;
  const list = document.getElementById("doctorPatientList");
  const queue = appointments.filter(a => ["Checked-In", "In Consultation", "Completed"].includes(a.status));
  if (queue.length === 0) {
    list.innerHTML = `<p class="muted">No checked-in patients ready for consultation.</p>`;
    return;
  }
  list.innerHTML = queue.map(a => `
    <div class="item-box">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong>[${a.queueNumber}] ${a.studentName} — ${a.unit}</strong>
        <span class="${badgeClass(a.status)}">${a.status}</span>
      </div>
      <p style="font-size:0.88rem; margin:0.4rem 0;">${window.GuwendUX.formatConsultationSummary(a.symptoms)}</p>
      ${a.status !== "Completed" ? `<button class="btn btn-success btn-sm" onclick="handleStatus('${a.id}', 'Completed', 'Consultation completed by Doctor')">Mark Consultation Completed</button>` : ""}
    </div>
  `).join("");
}

function renderAll() {
  renderLiveBoard();
  renderStudentPortal();
  renderStaffPortal();
  renderDoctorPortal();
}

// Event Handlers
document.getElementById("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const role = document.getElementById("roleSelect").value;
  const name = document.getElementById("userNameInput").value.trim();
  const pass = document.getElementById("passcodeInput").value;
  if (pass !== "1234") {
    alert("Invalid passcode! Use demo passcode: 1234");
    return;
  }
  currentUser = { role, name };
  document.getElementById("loginSection").classList.add("hidden");
  document.getElementById("navCtaBtn").classList.add("hidden");
  document.getElementById("userSessionBar").classList.remove("hidden");
  document.getElementById("currentUserLabel").textContent = window.FavianUX.getWelcomeBanner(role, name);

  document.querySelectorAll(".portal-view").forEach(el => el.classList.add("hidden"));
  if (role === "student") document.getElementById("studentPortal").classList.remove("hidden");
  if (role === "staff") document.getElementById("staffPortal").classList.remove("hidden");
  if (role === "doctor") document.getElementById("doctorPortal").classList.remove("hidden");
  renderAll();
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  currentUser = null;
  document.getElementById("userSessionBar").classList.add("hidden");
  document.getElementById("navCtaBtn").classList.remove("hidden");
  document.querySelectorAll(".portal-view").forEach(el => el.classList.add("hidden"));
  document.getElementById("loginSection").classList.remove("hidden");
});

document.getElementById("bookingForm").addEventListener("submit", e => {
  e.preventDefault();
  appointments = EClinicCore.createAppointment(appointments, {
    studentName: currentUser.name,
    unit: document.getElementById("clinicUnit").value,
    date: document.getElementById("visitDate").value,
    slot: document.getElementById("timeSlot").value,
    symptoms: document.getElementById("symptomsInput").value
  });
  e.target.reset();
  saveState();
});

window.handleApprove = id => {
  const item = appointments.find(a => a.id === id);
  if (!window.FavianUX.confirmApprovalAction("Approval", item.studentName)) return;
  appointments = EClinicCore.approveAppointment(appointments, id);
  saveState();
};

window.handleReject = id => {
  const reason = prompt("Enter rejection note for student:", "Selected time slot is full");
  if (reason === null) return;
  appointments = EClinicCore.updateQueueStatus(appointments, id, "Rejected", reason);
  saveState();
};

window.handleStatus = (id, status, note = null) => {
  appointments = EClinicCore.updateQueueStatus(appointments, id, status, note);
  saveState();
};

window.handleEmergency = id => {
  const reason = prompt("Enter mandatory emergency priority audit reason:", "Acute clinical symptoms");
  if (!reason) return;
  appointments = EClinicCore.prioritizeEmergency(appointments, id, reason);
  saveState();
};

window.handleStudentCancel = id => {
  const reason = window.GuwendUX.promptCancellationReason();
  if (reason === null) return;
  appointments = EClinicCore.cancelPendingAppointment(appointments, id, reason);
  saveState();
};

// Initial render
document.getElementById("visitDate").value = "2026-12-10";
renderAll();
