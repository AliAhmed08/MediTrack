import { Server } from "socket.io";

let io = null;

/**
 * Wires Socket.IO onto this microservice's HTTP server. Uses the path
 * "/api/appointments/socket.io" so it lines up with this service's
 * Ingress route in Kubernetes (infra/k8s/ingress.yaml routes
 * "/api/appointments" -> appointment-service) - the same prefix used
 * here means WebSocket upgrade requests reach the right pod whether
 * you're running this locally, via docker-compose, or behind the NGINX
 * Ingress Controller.
 */
export const initRealtime = (httpServer, corsOrigin) => {
  io = new Server(httpServer, {
    path: "/api/appointments/socket.io",
    cors: {
      origin: corsOrigin || "*",
    },
  });

  io.on("connection", (socket) => {
    console.log(`[realtime] client connected: ${socket.id}`);
    socket.on("disconnect", () => {
      console.log(`[realtime] client disconnected: ${socket.id}`);
    });
  });

  return io;
};

/**
 * Broadcasts an appointment change to every connected client. Safe to
 * call even if Socket.IO hasn't been initialized (e.g. in tests that
 * import app.js directly without going through server.js) - it just
 * no-ops.
 *
 * @param {"appointment:created"|"appointment:updated"|"appointment:deleted"} event
 * @param {object} payload
 */
export const emitAppointmentEvent = (event, payload) => {
  if (!io) return;
  io.emit(event, payload);
};
