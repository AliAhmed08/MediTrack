import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarClock, CalendarPlus } from "lucide-react";
import { useAppointments, useDeleteAppointment } from "../hooks/useAppointments.js";
import AppointmentCard from "../components/AppointmentCard.jsx";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";

/**
 * Lists all appointments as responsive cards with edit/delete actions.
 */
const Appointments = () => {
  const navigate = useNavigate();
  const { data: appointments = [], isLoading, isError, error } = useAppointments();
  const deleteAppointment = useDeleteAppointment();
  const [appointmentToDelete, setAppointmentToDelete] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const handleDeleteConfirm = () => {
    if (!appointmentToDelete) return;
    deleteAppointment.mutate(appointmentToDelete._id, {
      onSuccess: () => {
        setSuccessMessage("Appointment was removed successfully.");
        setTimeout(() => setSuccessMessage(""), 3000);
      },
    });
    setAppointmentToDelete(null);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Appointments</h1>
          <p className="page-subtitle">Track and manage upcoming patient visits.</p>
        </div>
        <Link to="/appointments/add" className="btn btn-primary">
          <CalendarPlus size={16} strokeWidth={2.2} /> Add Appointment
        </Link>
      </div>

      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      {isError && <div className="alert alert-error">{error.message}</div>}

      {isLoading ? (
        <Loader label="Loading appointments..." />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No appointments yet"
          description="Schedule your first appointment to get started."
          actionLabel="Add Appointment"
          onAction={() => navigate("/appointments/add")}
        />
      ) : (
        <div className="grid-cards">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointment={appt}
              onDelete={setAppointmentToDelete}
              onEdit={(a) => navigate(`/appointments/edit/${a._id}`)}
            />
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(appointmentToDelete)}
        title="Delete this appointment?"
        message="This will permanently remove the appointment from your records."
        confirmLabel={deleteAppointment.isPending ? "Deleting..." : "Delete"}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setAppointmentToDelete(null)}
      />
    </div>
  );
};

export default Appointments;
