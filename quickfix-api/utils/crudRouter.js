const express = require("express");
const getNextId = require("./getNextId");
const listQuery = require("./listQuery");

// Adds the CRUD routes that services and bookings both need.
function crudRouter(Model, validate, ...checks) {
  const router = express.Router();
  const notFound = (res) => res.status(404).json({ message: `${Model.modelName} not found` });

  router.param("id", (req, res, next, id) => {
    if (!/^\d+$/.test(id)) return notFound(res);
    next();
  });

  router.get("/", (req, res) => listQuery(Model, req, res));

  router.get("/:id", async (req, res) => {
    const item = await Model.findOne({ id: req.params.id });
    item ? res.json(item) : notFound(res);
  });

  router.post("/", validate, ...checks, async (req, res) => {
    const { _id, id, ...data } = req.body;
    const item = await Model.create({ ...data, id: await getNextId(Model) });
    res.status(201).json(item);
  });

  async function update(req, res) {
    const { _id, id, ...data } = req.body;
    const item = await Model.findOneAndUpdate({ id: req.params.id }, data, {
      returnDocument: "after",
      runValidators: true,
    });
    item ? res.json(item) : notFound(res);
  }

  router.put("/:id", validate, ...checks, update);
  router.patch("/:id", validate, ...checks, update);

  router.delete("/:id", async (req, res) => {
    const item = await Model.findOneAndDelete({ id: req.params.id });
    item ? res.json({}) : notFound(res);
  });

  return router;
}

module.exports = crudRouter;
