import { io } from "socket.io-client";

const PATIENTS_API_URL = import.meta.env.VITE_PATIENTS_API_URL || "http://localhost:5000/api";
const APPOINTMENTS_API_URL = import.meta.env.VITE_APPOINTMENTS_API_URL || "http://localhost:5001/api";

// Both services live at "<origin>/api", so the socket connection is the
// origin with the "/api" suffix stripped off, and the *path* below is
// what actually distinguishes the two servers. This is what lets the
// exact same logic work whether the two services are on different ports
// (docker-compose / local dev, e.g. localhost:5000 vs localhost:5001) or
// behind a single domain split only by path prefix (Kubernetes Ingress,
// e.g. hospital.local/api vs hospital.local/api/appointments).
const toOrigin = (apiUrl) => {
  if (!apiUrl || apiUrl.startsWith("/")) return undefined; // relative -> same origin as the page
  return apiUrl.replace(/\/api\/?$/, "");
};

// Matches server/utils/realtime.js's `path: "/api/socket.io"`.
export const patientsSocket = io(toOrigin(PATIENTS_API_URL), {
  path: "/api/socket.io",
  autoConnect: true,
  transports: ["websocket", "polling"],
});

// Matches appointment-service/utils/realtime.js's
// `path: "/api/appointments/socket.io"`.
export const appointmentsSocket = io(toOrigin(APPOINTMENTS_API_URL), {
  path: "/api/appointments/socket.io",
  autoConnect: true,
  transports: ["websocket", "polling"],
});
