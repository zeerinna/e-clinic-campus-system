// ============================================================================
// CLINICAL & CANCELLATION UX — Assigned to: Guwend (Clinical Module & DB Dev)
// Related Stories: US-07 (Doctor Dashboard), US-09 (Appointment Cancellation)
// ============================================================================

window.GuwendUX = {
  promptCancellationReason() {
    const reason = window.prompt(
      "Please enter a reason for cancelling this pending appointment:",
      "Schedule conflict with class"
    );
    if (reason === null) return null;
    return reason.trim() || "Cancelled by student";
  },

  formatConsultationSummary(symptoms) {
    return `Clinical Chief Complaint: ${symptoms}`;
  }
};