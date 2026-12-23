const Booking = require("../models/Booking");
const crudRouter = require("../utils/crudRouter");
const validate = require("../middleware/bookingValidation");
const fillServiceDetails = require("../middleware/fillServiceDetails");
const noDuplicate = require("../middleware/noDuplicateBooking");

module.exports = crudRouter(Booking, validate, fillServiceDetails, noDuplicate);
