// src/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
// Protect all citizen routes
router.use(authMiddleware);

// Citizen Settings & Profile
router.get('/dashboard', authMiddleware, roleMiddleware(["citizen"]),userController.getCitizenDashboard);
router.get('/alert', userController.getAllAlerts);
router.put('/me', userController.updateProfile);
router.put('/me/password', userController.changePassword);
router.put('/me/notifications', userController.updateNotificationSettings);
router.delete('/me', userController.deleteAccount);

module.exports = router;
