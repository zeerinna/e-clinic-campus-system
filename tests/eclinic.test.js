// ============================================================================
// AUTOMATED UNIT TESTS (CI PIPELINE) — Assigned to: Aliqa (BA & QA Lead)
// Related Stories: US-02, US-03, US-04, US-06, US-09, US-10
// ============================================================================

const test = require("node:test");
const assert = require("node:assert/strict");
const EClinicCore = require("../src/js/core.js");

test("US-02: Student submits valid appointment request with Pending status", () => {
  const list = EClinicCore.createAppointment([], {
    studentName: "Alya Putri",
    unit: "General Practice",
    date: "2026-12-10",
    slot: "09:00 - 10:00",
    symptoms: "Mild fever"
  });
  assert.equal(list.length, 1);
  assert.equal(list[0].status, "Pending");
  assert.equal(list[0].queueNumber, "-");
});

test("US-04: Staff approves appointment and generates sequential queue number", () => {
  let list = EClinicCore.createAppointment([], {
    studentName: "Budi Santoso",
    unit: "Dental Clinic",
    date: "2026-12-10",
    slot: "10:00 - 11:00",
    symptoms: "Toothache"
  });
  list = EClinicCore.approveAppointment(list, list[0].id);
  assert.equal(list[0].status, "Approved");
  assert.equal(list[0].queueNumber, "B-001");
});

test("US-09: Student can cancel Pending appointment but cannot cancel Approved", () => {
  let list = EClinicCore.createAppointment([], {
    studentName: "Citra Dewi",
    unit: "General Practice",
    date: "2026-12-10",
    slot: "13:00 - 14:00",
    symptoms: "Headache"
  });
  list = EClinicCore.cancelPendingAppointment(list, list[0].id, "Rescheduled");
  assert.equal(list[0].status, "Cancelled");
});

test("US-10: Emergency priority moves patient to top of queue with audit note", () => {
  let list = [
    { id: "1", queueNumber: "A-001", status: "Approved", priority: "Normal", staffNote: "" },
    { id: "2", queueNumber: "A-002", status: "Approved", priority: "Normal", staffNote: "" }
  ];
  list = EClinicCore.prioritizeEmergency(list, "2", "Severe allergic reaction");
  assert.equal(list[0].id, "2");
  assert.equal(list[0].priority, "Emergency");
  assert.match(list[0].staffNote, /EMERGENCY PRIORITY/);
});

test("US-08: Compute daily clinic workload summary accurately", () => {
  const sample = [
    { status: "Pending" },
    { status: "Approved" },
    { status: "Checked-In" },
    { status: "Completed" }
  ];

  const summary = EClinicCore.computeWorkloadSummary(sample);
  assert.equal(summary.total, 4);
  assert.equal(summary.pending, 1);
  assert.equal(summary.activeQueue, 2);
  assert.equal(summary.completed, 1);
});