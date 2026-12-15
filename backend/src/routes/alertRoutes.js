// src/routes/alertRoutes.js
const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

// All authenticated users can read alerts
router.get('/', authMiddleware, alertController.getAlerts);

// Only main_admin or super_admin can send manual alerts
router.post(
  '/manual',
  authMiddleware,
  roleMiddleware(['main_admin', 'super_admin']),
  alertController.sendManualAlert
);

module.exports = router;
