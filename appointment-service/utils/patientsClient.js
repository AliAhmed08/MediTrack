import axios from "axios";

// In Docker, this resolves via the internal bridge network using the
// backend container's SERVICE NAME ("backend"), not a hardcoded IP -
// e.g. http://backend:5000/api. Locally (outside Docker) it falls back
// to localhost.
const PATIENTS_SERVICE_URL = process.env.PATIENTS_SERVICE_URL || "http://localhost:5000/api";

const patientsClient = axios.create({
  baseURL: PATIENTS_SERVICE_URL,
  timeout: 5000,
});

/**
 * Fetches a single patient from the backend (patients) service.
 * Returns null if the patient does not exist or the service call fails,
 * so callers can decide how to handle a missing/unreachable patient.
 */
export const fetchPatientById = async (patientId) => {
  try {
    const { data } = await patientsClient.get(`/patients/${patientId}`);
    return data.data;
  } catch (error) {
    return null;
  }
};

export default patientsClient;
