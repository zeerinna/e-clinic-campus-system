// Core e-Clinic Business Logic (Shared between Browser UI and CI Unit Tests)

const EClinicCore = {
  generateQueueNumber(unit, existingCount) {
    const prefixMap = {
      "General Practice": "A",
      "Dental Clinic": "B",
      "Mental Counseling": "C"
    };
    const prefix = prefixMap[unit] || "Q";
    const num = String(existingCount + 1).padStart(3, "0");
    return `${prefix}-${num}`;
  },

  createAppointment(appointments, payload) {
    if (!payload.studentName || !payload.unit || !payload.date || !payload.slot) {
      throw new Error("Missing required appointment fields");
    }
    const newItem = {
      id: `APT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      queueNumber: "-",
      studentName: payload.studentName.trim(),
      unit: payload.unit,
      date: payload.date,
      slot: payload.slot,
      symptoms: (payload.symptoms || "").trim(),
      status: "Pending",
      priority: "Normal",
      staffNote: "Awaiting clinic staff verification"
    };
    return [...appointments, newItem];
  },

  approveAppointment(appointments, id, note = "Approved. Please arrive 10 mins early.") {
    const approvedCount = appointments.filter(a => a.queueNumber !== "-").length;
    return appointments.map(item => {
      if (item.id !== id) return item;
      return {
        ...item,
        status: "Approved",
        queueNumber: this.generateQueueNumber(item.unit, approvedCount),
        staffNote: note
      };
    });
  },

  updateQueueStatus(appointments, id, newStatus, note = null) {
    return appointments.map(item => {
      if (item.id !== id) return item;
      return {
        ...item,
        status: newStatus,
        staffNote: note !== null ? note : item.staffNote
      };
    });
  },

  prioritizeEmergency(appointments, id, reason = "Urgent medical condition") {
    const target = appointments.find(a => a.id === id);
    if (!target) return appointments;
    const updatedTarget = {
      ...target,
      priority: "Emergency",
      staffNote: `[EMERGENCY PRIORITY] ${reason}`
    };
    const others = appointments.filter(a => a.id !== id);
    return [updatedTarget, ...others];
  },

  cancelPendingAppointment(appointments, id, reason = "Cancelled by student") {
    return appointments.map(item => {
      if (item.id !== id) return item;
      if (item.status !== "Pending") {
        throw new Error("Only Pending appointments can be cancelled by students");
      }
      return {
        ...item,
        status: "Cancelled",
        staffNote: `Cancelled: ${reason}`
      };
    });
  },

  computeWorkloadSummary(appointments) {
    return {
      total: appointments.length,
      pending: appointments.filter(a => a.status === "Pending").length,
      activeQueue: appointments.filter(a => ["Approved", "Checked-In", "In Consultation"].includes(a.status)).length,
      completed: appointments.filter(a => a.status === "Completed").length
    };
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = EClinicCore;
}
