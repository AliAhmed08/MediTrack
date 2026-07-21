import dotenv from "dotenv";
dotenv.config();

import app from "../app.js";
import connectDB from "../config/db.js";

/**
 * Serverless entry point, used ONLY when this service is deployed to
 * Vercel (see server/vercel.json, which rewrites every request here).
 * server.js is the entry point everywhere else (local dev, Docker,
 * Kubernetes) - the two intentionally diverge:
 *
 *  - No http.Server / Socket.IO here. Vercel's Node.js runtime invokes
 *    this function per-request; it does not keep a persistent process
 *    alive for a WebSocket connection to attach to, and a "warm"
 *    instance can be frozen or recycled between requests at any time.
 *    REAL-TIME SYNC (Socket.IO) DOES NOT WORK ON THIS DEPLOYMENT TARGET.
 *    If live multi-device sync matters more than using Vercel
 *    specifically, deploy this service to a platform that supports
 *    long-running processes instead (Render, Railway, Fly.io, a plain
 *    VM) and keep using server.js as the entry point there.
 *
 *  - connectDB() is awaited on every invocation rather than once at
 *    startup, but is cheap after the first call on a warm instance
 *    because config/db.js caches the connection on `global` (see that
 *    file's comments) - this is what keeps a serverless deployment from
 *    exhausting your MongoDB Atlas connection limit.
 *
 * See infra/docs/DEPLOYMENT.md for the full Vercel + Atlas setup.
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
