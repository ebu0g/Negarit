// src/routes/superAdminRoutes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/superAdminController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateInput');

// All routes require authentication + super_admin role
router.use(authMiddleware);
router.use(roleMiddleware(['super_admin']));

// Dashboard
router.get('/dashboard', ctrl.getDashboard);

// Main Admin management
router.post(
  '/main-admins',
  validate(['full_name', 'phone_number', 'password', 'region']),
  ctrl.createMainAdmin
);
router.get('/main-admins',                    ctrl.listMainAdmins);
router.patch('/main-admins/:adminId',         ctrl.toggleMainAdmin);
router.post('/main-admins/:adminId/reset-password', ctrl.resetMainAdminPassword);

// Audit logs
router.get('/audit-logs', ctrl.getAuditLogs);

// Settings & AI oversight
router.get('/settings',    ctrl.getSettings);
router.get('/predictions', ctrl.getPredictions);

module.exports = router;
