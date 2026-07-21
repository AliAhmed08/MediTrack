import dotenv from "dotenv";
dotenv.config();

import http from "http";
import connectDB from "./config/db.js";
import app from "./app.js";
import { initRealtime } from "./utils/realtime.js";

const PORT = process.env.PORT || 5000;

// Socket.IO needs a raw http.Server to attach to (Express's app.listen()
// creates one internally but doesn't expose it), so we create it
// ourselves and hand the Express app to it as the request handler.
//
// This file (server.js) is the entry point for every LONG-RUNNING
// environment: local `npm run dev`, Docker, and Kubernetes. It is NOT
// used when deployed to Vercel - see api/index.js for that serverless
// entry point, which intentionally skips both the http.Server and
// Socket.IO (see api/index.js's comments for why).
const httpServer = http.createServer(app);
initRealtime(httpServer, process.env.CLIENT_URL);

connectDB()
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
    });
  })
  .catch((error) => {
    // connectDB() no longer exits the process itself (see config/db.js) -
    // that's this long-running entry point's job. The serverless entry
    // point (api/index.js) handles a failed connection differently.
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  });
