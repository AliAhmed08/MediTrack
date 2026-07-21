import { useEffect, useState } from "react";
import {
  ClipboardList,
  Mail,
  Phone,
  Pencil,
  Save,
  X,
  CalendarDays,
  Clock,
  UserRound,
  Users,
} from "lucide-react";
import { usePatients, useUpdatePatient } from "../hooks/usePatients.js";
import { useAppointments } from "../hooks/useAppointments.js";
import PatientStatusBadge from "../components/PatientStatusBadge.jsx";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import "./MedicalRecords.css";

const STATUSES = ["Stable", "Improving", "Monitoring", "Critical"];

const formatDate = (isoDate) => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};

/**
 * Two-panel view: a patient list on the left, and the selected patient's
 * medical record on the right - their clinical status, condition/notes
 * (editable), and their appointment history.
 *
 * This is the "Update record" step in the register -> book -> update
 * record -> dashboard updates workflow: saving an edit here goes through
 * the same useUpdatePatient mutation used everywhere else, so it
 * broadcasts over Socket.IO and every other connected dashboard picks up
 * the change within seconds (see hooks/useRealtimeSync.js) - including
 * the main Dashboard, without anyone needing to refresh.
 */
const MedicalRecords = () => {
  const { data: patients = [], isLoading: loadingPatients } = usePatients();
  const { data: appointments = [], isLoading: loadingAppointments } = useAppointments();
  const updatePatient = useUpdatePatient();

  const [selectedId, setSelectedId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({ status: "Stable", medicalCondition: "", notes: "" });
  const [successMessage, setSuccessMessage] = useState("");

  const selectedPatient = patients.find((p) => p._id === selectedId) || null;

  // If the selected patient disappears (deleted elsewhere, or the list
  // just hasn't loaded yet) fall back cleanly instead of showing a
  // stale/broken panel.
  useEffect(() => {
    if (selectedId && !loadingPatients && !patients.some((p) => p._id === selectedId)) {
      setSelectedId(null);
      setIsEditing(false);
    }
  }, [selectedId, patients, loadingPatients]);

  const startEditing = () => {
    if (!selectedPatient) return;
    setDraft({
      status: selectedPatient.status || "Stable",
      medicalCondition: selectedPatient.medicalCondition || "",
      notes: selectedPatient.notes || "",
    });
    setIsEditing(true);
  };

  const cancelEditing = () => setIsEditing(false);

  const saveEditing = () => {
    if (!selectedPatient) return;
    updatePatient.mutate(
      { id: selectedPatient._id, payload: draft },
      {
        onSuccess: () => {
          setIsEditing(false);
          setSuccessMessage("Medical record updated.");
          setTimeout(() => setSuccessMessage(""), 3000);
        },
      }
    );
  };

  const visitHistory = selectedPatient
    ? appointments
        .filter((a) => a.patient?._id === selectedPatient._id)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
    : [];

  return (
    <div className="page records-page">
      <div className="page-header">
        <div>
          <h1>Medical Records</h1>
          <p className="page-subtitle">Select a patient to view or update their clinical record.</p>
        </div>
      </div>

      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      <div className="records-layout">
        {/* ---- Left: patient list ---- */}
        <aside className="records-list card-surface">
          <div className="records-list-header">Patients ({patients.length})</div>

          {loadingPatients ? (
            <Loader label="Loading patients..." />
          ) : patients.length === 0 ? (
            <div className="records-list-empty">
              <Users size={22} strokeWidth={2} />
              <p>No patients yet</p>
            </div>
          ) : (
            <ul className="records-list-items">
              {patients.map((patient) => (
                <li key={patient._id}>
                  <button
                    type="button"
                    className={`records-list-item${patient._id === selectedId ? " active" : ""}`}
                    onClick={() => {
                      setSelectedId(patient._id);
                      setIsEditing(false);
                    }}
                  >
                    <span className="records-list-item-name">{patient.name}</span>
                    <span className="records-list-item-meta">
                      Age {patient.age} &middot; {patient.gender}
                    </span>
                    <PatientStatusBadge status={patient.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        {/* ---- Right: selected patient's record ---- */}
        <section className="records-detail card-surface">
          {!selectedPatient ? (
            <EmptyState
              icon={ClipboardList}
              title="Select a Patient"
              description="Choose a patient from the list to view their medical records."
            />
          ) : (
            <>
              <div className="records-detail-header">
                <div className="records-detail-identity">
                  <span className="records-detail-avatar">
                    <UserRound size={22} strokeWidth={2.2} />
                  </span>
                  <div>
                    <h2>{selectedPatient.name}</h2>
                    <p>
                      {selectedPatient.age} yrs &middot; {selectedPatient.gender}
                    </p>
                  </div>
                </div>

                {!isEditing ? (
                  <div className="records-detail-header-actions">
                    <PatientStatusBadge status={selectedPatient.status} />
                    <button type="button" className="btn btn-secondary" onClick={startEditing}>
                      <Pencil size={16} strokeWidth={2.2} /> Update Record
                    </button>
                  </div>
                ) : (
                  <div className="records-detail-header-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={saveEditing}
                      disabled={updatePatient.isPending}
                    >
                      <Save size={16} strokeWidth={2.2} />
                      {updatePatient.isPending ? "Saving..." : "Save"}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={cancelEditing}>
                      <X size={16} strokeWidth={2.2} /> Cancel
                    </button>
                  </div>
                )}
              </div>

              <div className="records-detail-contact">
                <p>
                  <Phone size={14} strokeWidth={2.2} /> {selectedPatient.phone}
                </p>
                <p>
                  <Mail size={14} strokeWidth={2.2} /> {selectedPatient.email}
                </p>
              </div>

              {!isEditing ? (
                <div className="records-detail-body">
                  <div className="records-detail-block">
                    <h4>Medical Condition</h4>
                    <p>{selectedPatient.medicalCondition || "—"}</p>
                  </div>
                  <div className="records-detail-block">
                    <h4>Clinical Notes</h4>
                    <p className={selectedPatient.notes ? "" : "muted"}>
                      {selectedPatient.notes || "No notes recorded yet."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="records-detail-body">
                  <div className="field">
                    <label htmlFor="record-status">Status</label>
                    <select
                      id="record-status"
                      value={draft.status}
                      onChange={(e) => setDraft((prev) => ({ ...prev, status: e.target.value }))}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="record-condition">Medical Condition</label>
                    <textarea
                      id="record-condition"
                      rows={2}
                      value={draft.medicalCondition}
                      onChange={(e) => setDraft((prev) => ({ ...prev, medicalCondition: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="record-notes">Clinical Notes</label>
                    <textarea
                      id="record-notes"
                      rows={4}
                      value={draft.notes}
                      onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
                      placeholder="Observations, treatment plan, follow-up items..."
                    />
                  </div>
                </div>
              )}

              <div className="records-detail-history">
                <h4>Visit History</h4>
                {loadingAppointments ? (
                  <Loader label="Loading visit history..." />
                ) : visitHistory.length === 0 ? (
                  <p className="muted">No appointments recorded for this patient yet.</p>
                ) : (
                  <ul className="records-visit-list">
                    {visitHistory.map((appt) => (
                      <li key={appt._id} className="records-visit-item">
                        <div>
                          <p className="records-visit-doctor">{appt.doctorName}</p>
                          <p className="records-visit-meta">
                            <CalendarDays size={13} strokeWidth={2.2} /> {formatDate(appt.date)}
                            <Clock size={13} strokeWidth={2.2} /> {appt.time}
                          </p>
                        </div>
                        <span className={`status-badge ${appt.status.toLowerCase()}`}>{appt.status}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default MedicalRecords;
