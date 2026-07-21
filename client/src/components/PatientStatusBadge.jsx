const STATUS_CLASS = {
  Stable: "stable",
  Improving: "improving",
  Monitoring: "monitoring",
  Critical: "critical",
};

/**
 * Small colored pill reflecting a patient's clinical status. Falls back
 * to "Stable" styling for any legacy record created before this field
 * existed (the backend defaults status to "Stable" too).
 */
const PatientStatusBadge = ({ status }) => {
  const label = status || "Stable";
  return <span className={`status-badge patient-status ${STATUS_CLASS[label] || "stable"}`}>{label}</span>;
};

export default PatientStatusBadge;
