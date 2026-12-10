// ============================================================================
// AUTH & APPROVAL UX HELPERS — Assigned to: Favian (Backend & Auth Engineer)
// Related Stories: US-01 (Role-Based Auth), US-04 (Approval/Rejection)
// ============================================================================

window.FavianUX = {
  getWelcomeBanner(role, name) {
    const labels = {
      student: "Student Patient Portal",
      staff: "Clinic Administration Desk",
      doctor: "Doctor Consultation Room"
    };
    const roleTitle = labels[role] || role;
    return `${roleTitle} • ${name}`;
  },

  confirmApprovalAction(actionLabel, studentName) {
    return window.confirm(
      `[e-Clinic Medical] Confirm ${actionLabel} and assign a live queue number for ${studentName}?`
    );
  }
};