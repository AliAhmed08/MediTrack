import express from "express";
import cors from "cors";
import patientRoutes from "./routes/patientRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import { checkAppointmentService } from "./utils/appointmentClient.js";

const app = express();

// CLIENT_URL can be a single origin (local/Docker/k8s) or a
// comma-separated list (production: a Netlify production URL plus its
// preview-deploy URLs, e.g. "https://meditrack.netlify.app,https://deploy-preview-12--meditrack.netlify.app").
const allowedOrigins = (process.env.CLIENT_URL || "*")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // No Origin header (e.g. curl, server-to-server, Postman) or a
    // wildcard configuration - allow it through.
    if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
};

// Core middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, service: "backend (patients)", message: "API is running" });
});

// Confirms the backend can reach the appointment microservice purely
// through internal cluster DNS (Service name "appointment-service"),
// with no public IP or firewall rule involved.
app.get("/api/health/appointment", async (req, res) => {
  const status = await checkAppointmentService();
  res.status(status.reachable ? 200 : 502).json({ success: status.reachable, appointmentService: status });
});

// Feature routes
// Note: appointments are handled by the separate "appointment" microservice
// (see /appointment-service), which calls this API's /api/patients/:id
// endpoint over the Docker network to validate/fetch patient data.
app.use("/api/patients", patientRoutes);

// 404 + centralized error handling (must be last)
app.use(notFound);
app.use(errorHandler);

export default app;
