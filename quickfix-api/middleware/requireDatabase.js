const connectDB = require("../connection");

// Makes sure the database is connected before a route uses it.
async function requireDatabase(req, res, next) {
  try {
    await connectDB();
  } catch (error) {
    console.log("MongoDB connection error:", error.message);
    return res.status(503).json({ message: "The database is not connected. Please try again in a moment." });
  }
  next();
}

module.exports = requireDatabase;
