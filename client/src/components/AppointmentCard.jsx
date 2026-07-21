import { CalendarDays, Clock, Pencil, Trash2, UserRound } from "lucide-react";
import "./AppointmentCard.css";

const STATUS_CLASS = {
  Scheduled: "scheduled",
  Completed: "completed",
  Cancelled: "cancelled",
};

const formatDate = (isoDate) => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/**
 * Displays a single appointment as a card with quick edit/delete actions.
 */
const AppointmentCard = ({ appointment, onDelete, onEdit, showActions = true }) => {
  const patientName = appointment.patient?.name || "Unknown patient";

  return (
    <div className="appt-card">
      <div className="appt-card-header">
        <div className="appt-card-patient">
          <span className="appt-card-avatar">
            <UserRound size={16} strokeWidth={2.2} />
          </span>
          <div>
            <h3>{patientName}</h3>
            <p>{appointment.doctorName}</p>
          </div>
        </div>
        <span className={`status-badge ${STATUS_CLASS[appointment.status] || "scheduled"}`}>
          {appointment.status}
        </span>
      </div>

      <div className="appt-card-meta">
        <p>
          <CalendarDays size={14} strokeWidth={2.2} /> {formatDate(appointment.date)}
        </p>
        <p>
          <Clock size={14} strokeWidth={2.2} /> {appointment.time}
        </p>
      </div>

      {appointment.reason && <p className="appt-card-reason">{appointment.reason}</p>}

      {showActions && (
        <div className="appt-card-actions">
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            aria-label="Edit appointment"
            onClick={() => onEdit(appointment)}
          >
            <Pencil size={16} strokeWidth={2.2} />
          </button>
          <button
            type="button"
            className="btn btn-danger btn-icon"
            aria-label="Delete appointment"
            onClick={() => onDelete(appointment)}
          >
            <Trash2 size={16} strokeWidth={2.2} />
          </button>
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;
