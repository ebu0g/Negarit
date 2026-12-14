// src/routes/mainAdminRoutes.js
const express = require('express');
const router = express.Router();

const mainAdminController = require('../controllers/mainAdminController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const learningController = require('../controllers/learningController');

// --------------------------- AUTH & ROLE CHECK ---------------------------
router.use(authMiddleware); // Verify JWT
router.use(roleMiddleware(['main_admin'])); // Only main admin can access

// --------------------------- DASHBOARD ---------------------------
router.get('/dashboard', mainAdminController.getDashboardOverview);

// --------------------------- USER MANAGEMENT ---------------------------
router.get('/users', mainAdminController.getAllUsers);
router.patch('/users/:user_id/promote', mainAdminController.promoteToTechAdmin);
router.patch('/users/:user_id/toggle-status', mainAdminController.toggleUserStatus);
router.get('/users/:id/history', mainAdminController.getUserHistory);

// --------------------------- REPORTS MANAGEMENT ---------------------------
router.get('/reports', mainAdminController.getAllReports);
router.patch('/reports/:report_id/verify', mainAdminController.verifyReport);

// --------------------------- ALERTS MANAGEMENT ---------------------------
router.post('/alerts/send', mainAdminController.sendManualAlert);

// --------------------------- LEARNING MANAGEMENT ---------------------------
// File upload handled by learningController.upload middleware
router.post('/learning', learningController.upload, mainAdminController.uploadLearningContent);

router.get('/learning', mainAdminController.getAllLearningContent);

router.put('/learning/:id', learningController.upload, mainAdminController.updateLearningContent);

router.delete('/learning/:id', mainAdminController.deleteLearningContent);

// --------------------------- SYSTEM SETTINGS ---------------------------
router.put('/settings', mainAdminController.updateSettings);

module.exports = router;
