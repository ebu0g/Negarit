// src/routes/mainAdminRoutes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/mainAdminController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const learningController = require('../controllers/learningController');

// All routes require auth + main_admin role
router.use(authMiddleware);
router.use(roleMiddleware(['main_admin']));

// ── Dashboard
router.get('/dashboard', ctrl.getDashboardOverview);

// ── User Management
router.get('/users',                          ctrl.getAllUsers);
router.patch('/users/:user_id/promote',       ctrl.promoteToTechAdmin);
router.patch('/users/:user_id/toggle-status', ctrl.toggleUserStatus);
router.get('/users/:id/history',              ctrl.getUserHistory);

// ── Reports
router.get('/reports',                            ctrl.getAllReports);
router.patch('/reports/:report_id/verify',        ctrl.verifyReport);
router.patch('/reports/:report_id/assign',        ctrl.assignReport);

// ── Alerts
router.post('/alerts/send', ctrl.sendManualAlert);

// ── Learning Content
router.post('/learning',    learningController.upload, ctrl.uploadLearningContent);
router.get('/learning',                               ctrl.getAllLearningContent);
router.put('/learning/:id', learningController.upload, ctrl.updateLearningContent);
router.delete('/learning/:id',                        ctrl.deleteLearningContent);

// ── Settings
router.get('/settings', ctrl.getSettings);
router.put('/settings',  ctrl.updateSettings);

module.exports = router;
