import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save, X } from "lucide-react";

const GENDERS = ["Male", "Female", "Other"];
const STATUSES = ["Stable", "Improving", "Monitoring", "Critical"];

const EMPTY_FORM = {
  name: "",
  age: "",
  gender: "",
  phone: "",
  email: "",
  medicalCondition: "",
  status: "Stable",
};

/**
 * Validates the patient form and returns an object of field -> error
 * message. An empty object means the form is valid.
 */
const validate = (values) => {
  const errors = {};

  if (!values.name.trim()) errors.name = "Full name is required.";
  else if (values.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";

  if (values.age === "" || values.age === null) errors.age = "Age is required.";
  else if (Number(values.age) < 0 || Number(values.age) > 120) errors.age = "Enter a realistic age.";

  if (!values.gender) errors.gender = "Please select a gender.";

  if (!values.phone.trim()) errors.phone = "Phone number is required.";

  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Enter a valid email address.";

  if (!values.medicalCondition.trim()) errors.medicalCondition = "Medical condition is required.";

  return errors;
};

/**
 * Controlled form for creating or editing a patient. Handles client-side
 * validation and delegates the actual API call to the parent via onSubmit,
 * so this component stays UI-only.
 */
const PatientForm = ({ initialValues = EMPTY_FORM, onSubmit, submitLabel = "Save Patient" }) => {
  const navigate = useNavigate();
  const [values, setValues] = useState({ ...EMPTY_FORM, ...initialValues });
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
      await onSubmit({ ...values, age: Number(values.age) });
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

      <div className={`field${errors.name ? " has-error" : ""}`}>
        <label htmlFor="name">Full Name</label>
        <input id="name" type="text" value={values.name} onChange={handleChange("name")} placeholder="e.g. Ahmed Hassan" />
        {errors.name && <span className="error-text">{errors.name}</span>}
      </div>

      <div className={`field${errors.age ? " has-error" : ""}`}>
        <label htmlFor="age">Age</label>
        <input id="age" type="number" min="0" max="120" value={values.age} onChange={handleChange("age")} placeholder="e.g. 34" />
        {errors.age && <span className="error-text">{errors.age}</span>}
      </div>

      <div className={`field${errors.gender ? " has-error" : ""}`}>
        <label htmlFor="gender">Gender</label>
        <select id="gender" value={values.gender} onChange={handleChange("gender")}>
          <option value="">Select gender</option>
          {GENDERS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        {errors.gender && <span className="error-text">{errors.gender}</span>}
      </div>

      <div className={`field${errors.phone ? " has-error" : ""}`}>
        <label htmlFor="phone">Phone Number</label>
        <input id="phone" type="tel" value={values.phone} onChange={handleChange("phone")} placeholder="e.g. 01012345678" />
        {errors.phone && <span className="error-text">{errors.phone}</span>}
      </div>

      <div className={`field${errors.email ? " has-error" : ""}`}>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={values.email} onChange={handleChange("email")} placeholder="e.g. ahmed@example.com" />
        {errors.email && <span className="error-text">{errors.email}</span>}
      </div>

      <div className={`field${errors.medicalCondition ? " has-error" : ""}`}>
        <label htmlFor="medicalCondition">Medical Condition</label>
        <textarea
          id="medicalCondition"
          rows={3}
          value={values.medicalCondition}
          onChange={handleChange("medicalCondition")}
          placeholder="e.g. Hypertension"
        />
        {errors.medicalCondition && <span className="error-text">{errors.medicalCondition}</span>}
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
        <button type="button" className="btn btn-secondary" onClick={() => navigate("/patients")}>
          <X size={16} strokeWidth={2.2} /> Cancel
        </button>
      </div>
    </form>
  );
};

export default PatientForm;
