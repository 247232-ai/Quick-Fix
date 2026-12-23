const express = require("express");
const getNextId = require("./getNextId");
const listQuery = require("./listQuery");

// Two requests at the same moment can pick the same next id. The unique index
// rejects the second one, so we try again with a new id.
async function createWithId(Model, data) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await Model.create({ ...data, id: await getNextId(Model) });
    } catch (error) {
      const idTaken = error.code === 11000 && error.keyPattern?.id;
      if (!idTaken || attempt === 20) throw error;
    }
  }
}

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
    const item = await createWithId(Model, data);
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
