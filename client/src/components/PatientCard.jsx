import { Link } from "react-router-dom";
import { Phone, Pencil, Trash2, Stethoscope } from "lucide-react";
import PatientStatusBadge from "./PatientStatusBadge.jsx";
import "./PatientCard.css";

/**
 * Displays a single patient as a card with quick edit/delete actions.
 */
const PatientCard = ({ patient, onDelete }) => {
  const initials = patient.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="patient-card">
      <div className="patient-card-top">
        <div className="patient-avatar">{initials}</div>
        <div className="patient-card-title">
          <h3>{patient.name}</h3>
          <p>
            {patient.age} yrs &middot; {patient.gender}
          </p>
        </div>
        <PatientStatusBadge status={patient.status} />
      </div>

      <div className="patient-card-info">
        <p>
          <Phone size={14} strokeWidth={2.2} /> {patient.phone}
        </p>
        <p>
          <Stethoscope size={14} strokeWidth={2.2} /> {patient.medicalCondition}
        </p>
      </div>

      <div className="patient-card-actions">
        <Link to={`/patients/edit/${patient._id}`} className="btn btn-secondary btn-icon" aria-label="Edit patient">
          <Pencil size={16} strokeWidth={2.2} />
        </Link>
        <button
          type="button"
          className="btn btn-danger btn-icon"
          aria-label="Delete patient"
          onClick={() => onDelete(patient)}
        >
          <Trash2 size={16} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
};

export default PatientCard;
