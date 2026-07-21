import "./DashboardCard.css";

/**
 * Compact stat card used on the Dashboard (e.g. Total Patients).
 */
const DashboardCard = ({ icon: Icon, label, value, tone = "primary" }) => {
  return (
    <div className={`dash-card dash-card--${tone}`}>
      <div className="dash-card-icon">
        <Icon size={22} strokeWidth={2.2} />
      </div>
      <div>
        <p className="dash-card-value">{value}</p>
        <p className="dash-card-label">{label}</p>
      </div>
    </div>
  );
};

export default DashboardCard;
