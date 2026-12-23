const Service = require("../models/Service");
const crudRouter = require("../utils/crudRouter");
const validate = require("../middleware/serviceValidation");

module.exports = crudRouter(Service, validate);
