require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const connectDB = require("./connection");
const Service = require("./models/Service");
const Booking = require("./models/Booking");

// Uses your own data/db.json if you put it there, otherwise the sample data.
const own = path.join(__dirname, "data", "db.json");
const file = fs.existsSync(own) ? own : path.join(__dirname, "data", "sample.json");

async function seed() {
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!data.services?.length) throw new Error(`No "services" found in ${file}`);

  await connectDB();
  await Service.deleteMany();
  await Booking.deleteMany();

  const number = (list) => list.map((item, i) => ({ ...item, id: Number(item.id) || i + 1 }));
  await Service.insertMany(number(data.services));
  await Booking.insertMany(number(data.bookings || []));

  console.log(`Done: ${data.services.length} services and ${(data.bookings || []).length} bookings added from ${path.basename(file)}`);
}

seed()
  .catch((error) => console.log("Seed failed:", error.message))
  .finally(() => mongoose.disconnect());
