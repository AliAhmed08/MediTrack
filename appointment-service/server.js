import dotenv from "dotenv";
dotenv.config();

import http from "http";
import connectDB from "./config/db.js";
import app from "./app.js";
import { initRealtime } from "./utils/realtime.js";

const PORT = process.env.PORT || 5001;

// Entry point for every LONG-RUNNING environment (local dev, Docker,
// Kubernetes). NOT used on Vercel - see api/index.js, which
// intentionally skips both the http.Server and Socket.IO.
const httpServer = http.createServer(app);
initRealtime(httpServer, process.env.CLIENT_URL);

connectDB()
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(
        `Appointment microservice running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`
      );
    });
  })
  .catch((error) => {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  });
