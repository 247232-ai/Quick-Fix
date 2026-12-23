// Adds the missing services and fixes old category names. Bookings are NOT deleted.
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./connection");
const Service = require("./models/Service");
const Booking = require("./models/Booking");
const getNextId = require("./utils/getNextId");
const { services } = require("./data/sample.json");

async function run() {
  await connectDB();

  for (const [from, to] of [["Phone", "Mobile"], ["AC", "AC & Cooling"]]) {
    await Service.updateMany({ category: from }, { category: to });
    await Booking.updateMany({ category: from }, { category: to });
  }

  let added = 0;
  for (const { id, ...service } of services) {
    if (await Service.findOne({ name: service.name })) continue;
    await Service.create({ ...service, id: await getNextId(Service) });
    added++;
  }
  console.log(`Done: ${added} services added, ${await Service.countDocuments()} in total`);
}

run()
  .catch((error) => console.log("Failed:", error.message))
  .finally(() => mongoose.disconnect());
