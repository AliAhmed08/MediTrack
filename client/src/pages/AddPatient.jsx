import { useNavigate } from "react-router-dom";
import PatientForm from "../components/PatientForm.jsx";
import { useCreatePatient } from "../hooks/usePatients.js";

/**
 * Page for creating a new patient. Delegates form UI to PatientForm and
 * handles the actual create call + redirect on success.
 */
const AddPatient = () => {
  const navigate = useNavigate();
  const createPatient = useCreatePatient();

  const handleCreate = async (values) => {
    await createPatient.mutateAsync(values);
    navigate("/patients");
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Add Patient</h1>
          <p className="page-subtitle">Enter the patient's details below.</p>
        </div>
      </div>

      <PatientForm onSubmit={handleCreate} submitLabel="Add Patient" />
    </div>
  );
};

export default AddPatient;
