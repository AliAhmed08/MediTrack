import dotenv from "dotenv";
dotenv.config();

import app from "../app.js";
import connectDB from "../config/db.js";

/**
 * Serverless entry point, used ONLY when this service is deployed to
 * Vercel (see appointment-service/vercel.json). server.js is the entry
 * point everywhere else. Same tradeoffs as server/api/index.js:
 * Socket.IO/real-time sync does not work in this deployment target,
 * and connectDB() relies on config/db.js's connection caching to avoid
 * exhausting the MongoDB Atlas connection limit across invocations.
 *
 * One extra thing to set correctly here: PATIENTS_SERVICE_URL (used by
 * utils/patientsClient.js to validate/fetch patient data) must point at
 * the BACKEND service's deployed Vercel URL, e.g.
 * "https://meditrack-backend.vercel.app/api" - not "http://backend:5000/api"
 * (that hostname only resolves inside the Docker/Kubernetes network).
 */
export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (error) {
    res.status(500).json({ success: false, message: "Database connection failed" });
    return;
  }

  app(req, res);
}
