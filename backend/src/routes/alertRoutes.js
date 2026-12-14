// src/routes/alertRoutes.js
const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');
const { authMiddleware } = require('../middleware/authMiddleware');

// Get alerts for logged-in user
router.get('/', authMiddleware, alertController.getAlerts);

// Send manual alert (only Main Admin / Super Admin)
router.post('/manual', authMiddleware, alertController.sendManualAlert);

module.exports = router;
