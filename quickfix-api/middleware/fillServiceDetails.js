// Takes the name, category and price from the database, so the client can't send
// its own price or book a service that doesn't exist.
const Service = require("../models/Service");
const Booking = require("../models/Booking");

async function fillServiceDetails(req, res, next) {
  if (!("serviceId" in req.body)) return next();

  const service = await Service.findOne({ id: req.body.serviceId });
  if (service) {
    req.body.serviceName = service.name;
    req.body.category = service.category;
    req.body.price = service.price;
    return next();
  }

  // the service was deleted later: old bookings can still be edited and keep their details
  const old = req.params.id && (await Booking.findOne({ id: req.params.id }));
  if (old && old.serviceId === Number(req.body.serviceId)) {
    delete req.body.serviceName;
    delete req.body.category;
    delete req.body.price;
    return next();
  }

  res.status(400).json({ message: "Selected service does not exist" });
}

module.exports = fillServiceDetails;
