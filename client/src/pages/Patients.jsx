import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, UserPlus, Users } from "lucide-react";
import { usePatients, useDeletePatient } from "../hooks/usePatients.js";
import PatientCard from "../components/PatientCard.jsx";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import "./Patients.css";

/**
 * Lists all patients as responsive cards with instant name search and
 * delete confirmation. Add/Edit are handled on their own pages.
 */
const Patients = () => {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [patientToDelete, setPatientToDelete] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  // Debounce search input so React Query doesn't fire a new query (and
  // therefore a new network request) on every keystroke.
  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(searchInput), 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const { data: patients = [], isLoading, isError, error } = usePatients(debouncedSearch);
  const deletePatient = useDeletePatient();

  const handleDeleteConfirm = () => {
    if (!patientToDelete) return;
    const name = patientToDelete.name;
    deletePatient.mutate(patientToDelete._id, {
      onSuccess: () => {
        setSuccessMessage(`${name} was removed successfully.`);
        setTimeout(() => setSuccessMessage(""), 3000);
      },
    });
    setPatientToDelete(null);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Patients</h1>
          <p className="page-subtitle">Manage patient records for your clinic.</p>
        </div>
        <Link to="/patients/add" className="btn btn-primary">
          <UserPlus size={16} strokeWidth={2.2} /> Add Patient
        </Link>
      </div>

      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      {isError && <div className="alert alert-error">{error.message}</div>}

      <div className="patients-search">
        <Search size={17} strokeWidth={2.2} />
        <input
          type="text"
          placeholder="Search patients by name..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      </div>

      {isLoading ? (
        <Loader label="Loading patients..." />
      ) : patients.length === 0 ? (
        <EmptyState
          icon={Users}
          title={debouncedSearch ? "No matching patients" : "No patients yet"}
          description={
            debouncedSearch
              ? "Try a different name, or clear the search."
              : "Add your first patient to get started."
          }
          actionLabel={debouncedSearch ? undefined : "Add Patient"}
          onAction={debouncedSearch ? undefined : () => navigate("/patients/add")}
        />
      ) : (
        <div className="grid-cards">
          {patients.map((patient) => (
            <PatientCard key={patient._id} patient={patient} onDelete={setPatientToDelete} />
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(patientToDelete)}
        title="Delete this patient?"
        message={`This will permanently remove ${patientToDelete?.name || "this patient"} from your records.`}
        confirmLabel={deletePatient.isPending ? "Deleting..." : "Delete"}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setPatientToDelete(null)}
      />
    </div>
  );
};

export default Patients;
