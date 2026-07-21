import axios from "axios";

// In Kubernetes, this resolves via internal cluster DNS using the
// appointment Service's SERVICE NAME ("appointment-service"), not a pod
// IP - e.g. http://appointment-service:5001/api - reachable with no
// public IP and no firewall rule since both Services live in the same
// namespace. Locally (outside the cluster) it falls back to localhost.
const APPOINTMENT_SERVICE_URL = process.env.APPOINTMENT_SERVICE_URL || "http://localhost:5001/api";

const appointmentClient = axios.create({
  baseURL: APPOINTMENT_SERVICE_URL,
  timeout: 5000,
});

/**
 * Pings the appointment microservice's health endpoint. Used by
 * GET /api/health/appointment to prove (and let an operator verify)
 * that the backend can reach the appointment service over the internal
 * network.
 */
export const checkAppointmentService = async () => {
  try {
    const { data } = await appointmentClient.get("/health");
    return { reachable: true, ...data };
  } catch (error) {
    return { reachable: false, message: error.message };
  }
};

export default appointmentClient;
