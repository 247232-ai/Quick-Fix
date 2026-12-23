// POST must have all required fields. PUT and PATCH check only the fields sent.
function validate(required, rules) {
  return (req, res, next) => {
    const body = req.body;
    if (!body || Array.isArray(body) || Object.keys(body).length === 0) {
      return res.status(400).json({ message: "Request body is empty" });
    }

    const errors = [];
    for (const field of required) {
      const missing = body[field] === undefined || String(body[field]).trim() === "";
      const sent = field in body;
      if (missing && (req.method === "POST" || sent)) errors.push(`${field} is required`);
    }
    for (const [field, [isValid, message]] of Object.entries(rules)) {
      if (body[field] !== undefined && body[field] !== "" && !isValid(body[field])) errors.push(message);
    }

    if (errors.length) return res.status(400).json({ message: errors.join(", ") });
    next();
  };
}

module.exports = validate;
