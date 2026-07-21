import mongoose from "mongoose";

/**
 * Cached across warm invocations. This matters in two different worlds:
 *  - Long-running processes (local dev, Docker, Kubernetes): connectDB()
 *    is called exactly once at startup, so caching is a no-op there.
 *  - Vercel serverless functions: each request can hit a "warm" instance
 *    that still has the previous invocation's module scope in memory.
 *    Without caching, every request would open a brand new MongoDB
 *    connection and quickly exhaust the connection limit on a shared
 *    Atlas cluster. `global` (not module-scope `let`) survives across
 *    invocations on the same warm instance, which a plain module
 *    variable is not guaranteed to.
 */
let cached = global.__mongooseConn;
if (!cached) {
  cached = global.__mongooseConn = { conn: null, promise: null };
}

/**
 * Establishes (or reuses) a connection to MongoDB using the URI provided
 * in the environment variables. Does NOT call process.exit on failure -
 * that's the caller's responsibility (server.js exits the process for
 * long-running environments; a serverless handler should instead return
 * a 500 response and let the platform retry the next request).
 */
const connectDB = async () => {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGO_URI).then((conn) => {
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null; // let the next call retry instead of reusing a failed promise
    throw error;
  }

  return cached.conn;
};

export default connectDB;
