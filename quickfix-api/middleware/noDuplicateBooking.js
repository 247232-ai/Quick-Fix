// Stops a second booking for the same service, date and time slot
// by the same person (same email OR same phone). Cancelled bookings don't count.
const Booking = require("../models/Booking");

const cleanEmail = (email) => String(email || "").trim().toLowerCase();
// 03001234567, 0300-1234567 and +923001234567 are the same number
const cleanPhone = (phone) => String(phone || "").replace(/\D/g, "").slice(-10);
const isCancelled = (status) => /^cancel/i.test(status || "");

// person + slot pairs being saved right now, so a double click can't slip through
const busy = new Set();

async function noDuplicateBooking(req, res, next) {
  let booking = req.body;

  if (req.method !== "POST") {
    const old = await Booking.findOne({ id: req.params.id });
    if (!old) return next();
    const changed = ["serviceId", "date", "timeSlot", "email", "phone"].some(
      (f) => f in req.body && String(req.body[f]) !== String(old.get(f))
    );
    const reopened = isCancelled(old.status) && "status" in req.body && !isCancelled(req.body.status);
    if (!changed && !reopened) return next();
    booking = { ...old.toObject(), ...req.body };
  }

  if (isCancelled(booking.status)) return next();

  const slot = { serviceId: Number(booking.serviceId), date: booking.date, timeSlot: booking.timeSlot };
  const email = cleanEmail(booking.email);
  const phone = cleanPhone(booking.phone);
  // locked per person, so different customers never block each other
  const keys = [email, phone].filter(Boolean).map((person) => JSON.stringify([slot, person]));
  const duplicate = () =>
    res.status(409).json({ message: "You have already booked this service for this date and time." });

  if (keys.some((key) => busy.has(key))) {
    return res.status(409).json({ message: "Your booking is already being saved. Please wait." });
  }
  keys.forEach((key) => busy.add(key));
  res.on("close", () => keys.forEach((key) => busy.delete(key)));

  const sameSlot = await Booking.find(slot);

  const found = sameSlot.some(
    (b) =>
      String(b.id) !== String(req.params.id) &&
      !isCancelled(b.status) &&
      ((email && cleanEmail(b.get("email")) === email) || (phone && cleanPhone(b.phone) === phone))
  );

  if (found) return duplicate();
  next();
}

module.exports = noDuplicateBooking;
