import { Bell, UserRound } from "lucide-react";
import "./Navbar.css";

/**
 * Top bar showing the current page title, a live-sync status dot, and a
 * lightweight profile placeholder.
 */
const Navbar = ({ title, isLive }) => {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="navbar">
      <div>
        <h2 className="navbar-title">{title}</h2>
        <p className="navbar-date">{today}</p>
      </div>

      <div className="navbar-actions">
        <div
          className={`navbar-live${isLive ? " is-live" : ""}`}
          title={isLive ? "Live - changes sync automatically" : "Reconnecting..."}
        >
          <span className="navbar-live-dot" />
          {isLive ? "Live" : "Reconnecting..."}
        </div>

        <button className="navbar-icon-btn" type="button" aria-label="Notifications">
          <Bell size={18} strokeWidth={2.2} />
        </button>
        <div className="navbar-profile">
          <span className="navbar-avatar">
            <UserRound size={18} strokeWidth={2.2} />
          </span>
          <div>
            <p className="navbar-profile-name">Dr. Omar Fathy</p>
            <p className="navbar-profile-role">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
