// Gives the next simple number id (1, 2, 3...), like JSON Server does.
async function getNextId(Model) {
  const last = await Model.findOne().sort({ id: -1 });
  return last ? last.id + 1 : 1;
}

module.exports = getNextId;
