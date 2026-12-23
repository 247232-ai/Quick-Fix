const validate = require("./validate");

module.exports = validate(["name", "category", "price"], {
  price: [(v) => Number(v) >= 0, "price must be a number, 0 or more"],
});
