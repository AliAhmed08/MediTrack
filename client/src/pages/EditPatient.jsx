import { useNavigate, useParams } from "react-router-dom";
import PatientForm from "../components/PatientForm.jsx";
import Loader from "../components/Loader.jsx";
import { usePatient, useUpdatePatient } from "../hooks/usePatients.js";

/**
 * Page for editing an existing patient. Loads the patient by id from the
 * route params (served instantly from cache if already fetched elsewhere
 * in the app, e.g. the Patients list), then reuses PatientForm pre-filled
 * with its current data.
 */
const EditPatient = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: patient, isLoading, isError, error } = usePatient(id);
  const updatePatient = useUpdatePatient();

  const handleUpdate = async (values) => {
    await updatePatient.mutateAsync({ id, payload: values });
    navigate("/patients");
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Edit Patient</h1>
          <p className="page-subtitle">Update the patient's details below.</p>
        </div>
      </div>

      {isLoading ? (
        <Loader label="Loading patient..." />
      ) : isError ? (
        <div className="alert alert-error">{error.message}</div>
      ) : (
        <PatientForm initialValues={patient} onSubmit={handleUpdate} submitLabel="Save Changes" />
      )}
    </div>
  );
};

export default EditPatient;
