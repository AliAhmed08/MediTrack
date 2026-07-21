import { Link, useNavigate } from "react-router-dom";
import { Users, CalendarClock, CalendarCheck2, UserPlus, CalendarPlus } from "lucide-react";
import { usePatients } from "../hooks/usePatients.js";
import { useAppointments } from "../hooks/useAppointments.js";
import DashboardCard from "../components/DashboardCard.jsx";
import AppointmentCard from "../components/AppointmentCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loader from "../components/Loader.jsx";
import "./Dashboard.css";

/**
 * Landing page showing high-level stats and the most recent appointments.
 * Both queries are backed by React Query, so their counters update
 * automatically - not just after actions taken on this device, but any
 * time a real-time event invalidates the cache (see useRealtimeSync),
 * e.g. another nurse creating an appointment on a different device.
 */
const Dashboard = () => {
  const navigate = useNavigate();
  const { data: patients = [], isLoading: loadingPatients } = usePatients();
  const { data: appointments = [], isLoading: loadingAppointments } = useAppointments();

  const upcomingCount = appointments.filter((a) => a.status === "Scheduled").length;
  const recentAppointments = [...appointments]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 4);

  const isLoading = loadingPatients || loadingAppointments;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Welcome back 👋</h1>
          <p className="page-subtitle">Here's what's happening at your clinic today.</p>
        </div>
        <div className="dashboard-quick-actions">
          <Link to="/patients/add" className="btn btn-secondary">
            <UserPlus size={16} strokeWidth={2.2} /> Add Patient
          </Link>
          <Link to="/appointments/add" className="btn btn-primary">
            <CalendarPlus size={16} strokeWidth={2.2} /> Add Appointment
          </Link>
        </div>
      </div>

      <div className="dashboard-stats">
        <DashboardCard icon={Users} label="Total Patients" value={patients.length} tone="primary" />
        <DashboardCard
          icon={CalendarClock}
          label="Total Appointments"
          value={appointments.length}
          tone="accent"
        />
        <DashboardCard
          icon={CalendarCheck2}
          label="Scheduled Appointments"
          value={upcomingCount}
          tone="warning"
        />
      </div>

      <div className="dashboard-section-header">
        <h2>Recent Appointments</h2>
        <Link to="/appointments" className="dashboard-view-all">
          View all
        </Link>
      </div>

      {isLoading ? (
        <Loader label="Loading dashboard..." />
      ) : recentAppointments.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No appointments yet"
          description="Schedule your first appointment to see it appear here."
          actionLabel="Add Appointment"
          onAction={() => navigate("/appointments/add")}
        />
      ) : (
        <div className="grid-cards">
          {recentAppointments.map((appt) => (
            <AppointmentCard key={appt._id} appointment={appt} showActions={false} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
