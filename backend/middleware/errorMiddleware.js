exports.notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.originalUrl}` });

exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.code === 11000) status = 409;
  if (status === 500) console.error(err);
  const message = status === 500 ? 'Server error' : status === 409 ? 'Record already exists' : err.message;
  res.status(status).json({ message });
};
