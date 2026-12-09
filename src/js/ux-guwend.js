// ============================================================================
// CLINICAL & CANCELLATION UX — Assigned to: Guwend (Clinical Module & DB Dev)
// Related Stories: US-07 (Doctor Dashboard), US-09 (Appointment Cancellation)
// ============================================================================

window.GuwendUX = {
  // TODO (Guwend): Customize cancellation reason prompt & consultation badge text
  promptCancellationReason() {
    const reason = window.prompt("Optional: Enter reason for cancelling this appointment:", "Schedule conflict");
    return reason === null ? null : (reason.trim() || "Cancelled by student");
  },

  formatConsultationSummary(symptoms) {
    return `Reported Symptoms: ${symptoms}`;
  }
};
