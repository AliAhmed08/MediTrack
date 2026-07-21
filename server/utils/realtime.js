import { Server } from "socket.io";

// Kept module-level (not exported as a class) so any controller can just
// `import { emitPatientEvent } from "../utils/realtime.js"` without having
// to thread an `io` instance through every function call.
let io = null;

/**
 * Wires Socket.IO onto the existing HTTP server, right alongside the
 * Express REST API. Uses a distinct `path` (rather than the default
 * "/socket.io") so it lines up with this service's Ingress route in
 * Kubernetes (infra/k8s/ingress.yaml routes "/api" -> backend-service) -
 * the same path prefix used here means WebSocket upgrade requests get
 * routed to the right pod whether you're running this locally, via
 * docker-compose, or behind the NGINX Ingress Controller.
 */
export const initRealtime = (httpServer, corsOrigin) => {
  io = new Server(httpServer, {
    path: "/api/socket.io",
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
 * Broadcasts a patient change to every connected client (every open
 * dashboard tab/device). Safe to call even if Socket.IO hasn't been
 * initialized (e.g. in tests that import app.js directly without going
 * through server.js) - it just no-ops.
 *
 * @param {"patient:created"|"patient:updated"|"patient:deleted"} event
 * @param {object} payload
 */
export const emitPatientEvent = (event, payload) => {
  if (!io) return;
  io.emit(event, payload);
};
