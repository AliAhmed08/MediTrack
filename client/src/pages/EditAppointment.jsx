import { useNavigate, useParams } from "react-router-dom";
import AppointmentForm from "../components/AppointmentForm.jsx";
import Loader from "../components/Loader.jsx";
import { useAppointment, useUpdateAppointment } from "../hooks/useAppointments.js";

/**
 * Page for editing an existing appointment, pre-filled with its current data.
 */
const EditAppointment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: appointment, isLoading, isError, error } = useAppointment(id);
  const updateAppointment = useUpdateAppointment();

  const handleUpdate = async (values) => {
    await updateAppointment.mutateAsync({ id, payload: values });
    navigate("/appointments");
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Edit Appointment</h1>
          <p className="page-subtitle">Update the appointment details below.</p>
        </div>
      </div>

      {isLoading ? (
        <Loader label="Loading appointment..." />
      ) : isError ? (
        <div className="alert alert-error">{error.message}</div>
      ) : (
        <AppointmentForm initialValues={appointment} onSubmit={handleUpdate} submitLabel="Save Changes" />
      )}
    </div>
  );
};

export default EditAppointment;
