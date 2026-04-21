// FIX: Converted from CommonJS to ESM — project uses "type":"module" in package.json
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // FIX: Log as error but don't call process.exit(1) — this kills the entire server
    // even for transient network issues. The server should stay up and retry connections.
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.error('⚠️  Server will continue running but database operations will fail until MongoDB is reachable.');
  }
};

export default connectDB;
