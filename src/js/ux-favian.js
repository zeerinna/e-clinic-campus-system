// ============================================================================
// AUTH & APPROVAL UX HELPERS — Assigned to: Favian (Backend & Auth Engineer)
// Related Stories: US-01 (Role-Based Auth), US-04 (Approval/Rejection)
// ============================================================================

window.FavianUX = {
  // TODO (Favian): Customize role welcome message or approval confirmation prompt
  getWelcomeBanner(role, name) {
    const labels = {
      student: "Student Portal",
      staff: "Clinic Admin Desk",
      doctor: "Doctor Consultation Room"
    };
    return `${labels[role] || role} — ${name}`;
  },

  confirmApprovalAction(actionLabel, studentName) {
    return window.confirm(`Confirm ${actionLabel} for ${studentName}?`);
  }
};
