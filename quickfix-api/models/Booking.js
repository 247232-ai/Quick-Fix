const mongoose = require("mongoose");
const options = require("./options");

const bookingSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true },
    serviceId: { type: Number, required: true },
    serviceName: String,
    category: String,
    price: Number,
    device: { type: String, required: true },
    problem: { type: String, required: true },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    serviceType: String,
    address: String,
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    email: String,
    status: { type: String, default: "Pending" },
    createdAt: { type: String, default: () => new Date().toISOString() },
  },
  options
);

module.exports = mongoose.model("Booking", bookingSchema);
