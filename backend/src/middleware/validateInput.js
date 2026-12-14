// src/middleware/validateInput.js
function validate(requiredFields) {
  return (req, res, next) => {
    const missing = requiredFields.filter(f => !req.body[f]);
    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing fields: ${missing.join(', ')}`
      });
    }
    next();
  };
}

module.exports = validate;
