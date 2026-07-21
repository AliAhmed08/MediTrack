import mongoose from "mongoose";

/**
 * Cached across warm invocations - see server/config/db.js for the full
 * explanation. Same reasoning applies here: this service also deploys
 * to Vercel as a serverless function (appointment-service/api/index.js),
 * where connection caching is what prevents exhausting the MongoDB
 * Atlas connection limit.
 */
let cached = global.__mongooseConn;
if (!cached) {
  cached = global.__mongooseConn = { conn: null, promise: null };
}

/**
 * Establishes (or reuses) a connection to MongoDB. Does NOT call
 * process.exit on failure - that's the caller's responsibility
 * (server.js exits for long-running environments; the serverless
 * handler returns a 500 instead).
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
    cached.promise = null;
    throw error;
  }

  return cached.conn;
};

export default connectDB;
