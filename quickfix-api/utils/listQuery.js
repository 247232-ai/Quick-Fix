// Supports the same URL options as JSON Server:
// ?category=Phone  ?q=screen  ?price_gte=100  ?_sort=price&_order=desc  ?_page=1&_limit=6
const escape = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function listQuery(Model, req, res) {
  const { q, _sort, _order, _page, _limit, _start, _end, ...rest } = req.query;
  const conditions = [];
  const paths = Model.schema.paths;

  for (const [key, value] of Object.entries(rest)) {
    const match = key.match(/^(.*?)(_gte|_lte|_ne|_like)?$/);
    const field = match[1];
    const operator = match[2];
    if (!paths[field]) continue; // ignore unknown options

    const values = [].concat(value);
    if (operator === "_gte") conditions.push({ [field]: { $gte: values[0] } });
    else if (operator === "_lte") conditions.push({ [field]: { $lte: values[0] } });
    else if (operator === "_ne") conditions.push({ [field]: { $nin: values } });
    else if (operator === "_like") conditions.push({ [field]: new RegExp(escape(values[0]), "i") });
    else conditions.push({ [field]: { $in: values } });
  }

  if (q) {
    const text = new RegExp(escape(q), "i");
    const textFields = Object.keys(paths).filter((p) => paths[p].instance === "String");
    conditions.push({ $or: textFields.map((p) => ({ [p]: text })) });
  }

  const filter = conditions.length ? { $and: conditions } : {};

  const sort = {};
  const orders = String(_order || "").split(",");
  String(_sort || "id")
    .split(",")
    .forEach((field, i) => {
      sort[field] = orders[i] === "desc" ? -1 : 1;
    });
  // bookings with the same date need a fixed order, or pages repeat and skip rows
  if (!sort.id) sort.id = 1;

  let query = Model.find(filter).sort(sort);

  if (_page || _limit) {
    const limit = Math.max(Number(_limit) || 10, 1);
    const page = Math.max(Number(_page) || 1, 1);
    query = query.skip(_start ? Number(_start) : (page - 1) * limit).limit(limit);
  } else if (_start) {
    query = query.skip(Number(_start));
    if (_end) query = query.limit(Number(_end) - Number(_start));
  }

  const [items, total] = await Promise.all([query, Model.countDocuments(filter)]);
  res.set("X-Total-Count", String(total));
  res.json(items);
}

module.exports = listQuery;
