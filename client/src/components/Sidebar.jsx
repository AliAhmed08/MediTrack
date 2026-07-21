import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, CalendarClock, ClipboardList, Stethoscope } from "lucide-react";
import "./Sidebar.css";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/patients", label: "Patients", icon: Users },
  { to: "/appointments", label: "Appointments", icon: CalendarClock },
  { to: "/medical-records", label: "Medical Records", icon: ClipboardList },
];

/**
 * Left-hand navigation. Highlights the active page using NavLink's
 * built-in isActive state.
 */
const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-brand-icon">
          <Stethoscope size={20} strokeWidth={2.4} />
        </span>
        <div>
          <p className="sidebar-brand-name">MediTrack</p>
          <p className="sidebar-brand-tag">Care, organized</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
          >
            <Icon size={18} strokeWidth={2.2} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>MediTrack v1.0</p>
        <p>University SE Project</p>
      </div>
    </aside>
  );
};

export default Sidebar;
