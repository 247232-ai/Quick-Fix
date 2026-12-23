const mongoose = require("mongoose");
const options = require("./options");

const serviceSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    duration: Number,
    warranty: Number,
    description: String,
  },
  options
);

module.exports = mongoose.model("Service", serviceSchema);
