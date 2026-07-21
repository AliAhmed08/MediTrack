import { useNavigate } from "react-router-dom";
import AppointmentForm from "../components/AppointmentForm.jsx";
import { useCreateAppointment } from "../hooks/useAppointments.js";

/**
 * Page for scheduling a new appointment.
 */
const AddAppointment = () => {
  const navigate = useNavigate();
  const createAppointment = useCreateAppointment();

  const handleCreate = async (values) => {
    await createAppointment.mutateAsync(values);
    navigate("/appointments");
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Add Appointment</h1>
          <p className="page-subtitle">Schedule a new patient visit.</p>
        </div>
      </div>

      <AppointmentForm onSubmit={handleCreate} submitLabel="Add Appointment" />
    </div>
  );
};

export default AddAppointment;
