require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./connection");
const logger = require("./middleware/logger");
const requireDatabase = require("./middleware/requireDatabase");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const serviceRoutes = require("./routes/serviceRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const Service = require("./models/Service");
const Booking = require("./models/Booking");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.CLIENT_URL, exposedHeaders: ["X-Total-Count"] }));
app.use(express.json());
app.use(logger);

app.get("/", (req, res) => res.json({ app: process.env.APP_NAME }));

app.use(requireDatabase);
app.get("/services-count", async (req, res) => res.json({ count: await Service.countDocuments() }));
app.get("/bookings-count", async (req, res) => res.json({ count: await Booking.countDocuments() }));
app.use("/services", serviceRoutes);
app.use("/bookings", bookingRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => console.log(`${process.env.APP_NAME} is running on http://localhost:${PORT}`));

connectDB()
  .then(() => console.log("MongoDB connected successfully"))
  .catch((error) => console.log("MongoDB connection error:", error.message));
