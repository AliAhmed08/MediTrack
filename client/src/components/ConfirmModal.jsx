import { TriangleAlert } from "lucide-react";
import "./ConfirmModal.css";

/**
 * Small confirmation dialog used before destructive actions like
 * deleting a patient or appointment.
 */
const ConfirmModal = ({ open, title, message, onConfirm, onCancel, confirmLabel = "Delete" }) => {
  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-icon">
          <TriangleAlert size={22} strokeWidth={2.2} />
        </div>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
