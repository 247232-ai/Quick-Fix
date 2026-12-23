function errorHandler(err, req, res, next) {
  console.log(err.message);
  const badInput = err.name === "ValidationError" || err.name === "CastError";
  const status = badInput ? 400 : err.status || 500;
  res.status(status).json({ message: err.message });
}

module.exports = errorHandler;
