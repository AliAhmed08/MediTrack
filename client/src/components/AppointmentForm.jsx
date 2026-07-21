import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save, X } from "lucide-react";
import { usePatients } from "../hooks/usePatients.js";

const STATUSES = ["Scheduled", "Completed", "Cancelled"];

const EMPTY_FORM = {
  patient: "",
  doctorName: "",
  date: "",
  time: "",
  reason: "",
  status: "Scheduled",
};

const validate = (values) => {
  const errors = {};

  if (!values.patient) errors.patient = "Please select a patient.";
  if (!values.doctorName.trim()) errors.doctorName = "Doctor name is required.";
  if (!values.date) errors.date = "Appointment date is required.";
  if (!values.time) errors.time = "Appointment time is required.";
  if (!values.reason.trim()) errors.reason = "Please provide a reason for the visit.";

  return errors;
};

// Converts an ISO date string into the yyyy-MM-dd shape the <input type="date">
// element expects.
const toDateInputValue = (isoDate) => {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

/**
 * Controlled form for creating or editing an appointment. Fetches the
 * patient list for the dropdown and reports validation errors inline.
 */
const AppointmentForm = ({ initialValues = EMPTY_FORM, onSubmit, submitLabel = "Save Appointment" }) => {
  const navigate = useNavigate();
  // React Query serves this from cache instantly if it's already been
  // fetched elsewhere (e.g. the Patients page), and fetches it in the
  // background otherwise - no manual "fetch on mount if empty" needed.
  const { data: patients = [] } = usePatients();

  const [values, setValues] = useState({
    ...EMPTY_FORM,
    ...initialValues,
    patient: initialValues.patient?._id || initialValues.patient || "",
    date: toDateInputValue(initialValues.date),
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleChange = (field) => (e) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setApiError("");
    try {
      await onSubmit(values);
      setValues(EMPTY_FORM);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      {apiError && <div className="alert alert-error">{apiError}</div>}

      <div className={`field${errors.patient ? " has-error" : ""}`}>
        <label htmlFor="patient">Patient</label>
        <select id="patient" value={values.patient} onChange={handleChange("patient")}>
          <option value="">Select a patient</option>
          {patients.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>
        {errors.patient && <span className="error-text">{errors.patient}</span>}
        {patients.length === 0 && (
          <span className="error-text">No patients found. Add a patient first.</span>
        )}
      </div>

      <div className={`field${errors.doctorName ? " has-error" : ""}`}>
        <label htmlFor="doctorName">Doctor Name</label>
        <input
          id="doctorName"
          type="text"
          value={values.doctorName}
          onChange={handleChange("doctorName")}
          placeholder="e.g. Dr. Omar Fathy"
        />
        {errors.doctorName && <span className="error-text">{errors.doctorName}</span>}
      </div>

      <div className={`field${errors.date ? " has-error" : ""}`}>
        <label htmlFor="date">Date</label>
        <input id="date" type="date" value={values.date} onChange={handleChange("date")} />
        {errors.date && <span className="error-text">{errors.date}</span>}
      </div>

      <div className={`field${errors.time ? " has-error" : ""}`}>
        <label htmlFor="time">Time</label>
        <input id="time" type="time" value={values.time} onChange={handleChange("time")} />
        {errors.time && <span className="error-text">{errors.time}</span>}
      </div>

      <div className={`field${errors.reason ? " has-error" : ""}`}>
        <label htmlFor="reason">Reason</label>
        <textarea
          id="reason"
          rows={3}
          value={values.reason}
          onChange={handleChange("reason")}
          placeholder="e.g. Follow-up consultation"
        />
        {errors.reason && <span className="error-text">{errors.reason}</span>}
      </div>

      <div className="field">
        <label htmlFor="status">Status</label>
        <select id="status" value={values.status} onChange={handleChange("status")}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          <Save size={16} strokeWidth={2.2} /> {submitting ? "Saving..." : submitLabel}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => navigate("/appointments")}>
          <X size={16} strokeWidth={2.2} /> Cancel
        </button>
      </div>
    </form>
  );
};

export default AppointmentForm;
