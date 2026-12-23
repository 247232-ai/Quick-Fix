const validate = require("./validate");

module.exports = validate(
  ["serviceId", "device", "problem", "date", "timeSlot", "customerName", "phone"],
  {
    serviceId: [(v) => Number.isInteger(Number(v)), "serviceId must be a number"],
    phone: [(v) => /^[0-9+\-\s]{7,15}$/.test(v), "phone is not valid"],
  }
);
