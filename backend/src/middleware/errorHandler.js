// Express error handler
module.exports = (err, req, res, next) => {
  console.error('Unhandled error:', err);
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  if (process.env.NODE_ENV === 'development') {
    res.status(status).json({ success: false, message, stack: err.stack });
  } else {
    res.status(status).json({ success: false, message });
  }
};
