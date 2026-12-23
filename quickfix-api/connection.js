const mongoose = require("mongoose");

let connecting = null;

// Every request can call this. It connects once, and tries again if the last try failed.
async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGO_URL) throw new Error("MONGO_URL is not set");

  if (!connecting) {
    connecting = mongoose
      .connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 8000 })
      .finally(() => (connecting = null));
  }
  await connecting;
}

module.exports = connectDB;
