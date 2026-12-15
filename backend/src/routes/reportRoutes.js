// src/routes/reportRoutes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/reportController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

// Citizen: submit report
router.post('/',        authMiddleware, roleMiddleware(['citizen']), ctrl.submitReport);

// Citizen: view own reports
router.get('/mine',     authMiddleware, roleMiddleware(['citizen']), ctrl.getMyReports);

// Tech admin: assigned reports + actions
router.get('/assigned', authMiddleware, roleMiddleware(['technical_admin']), ctrl.getAssignedReports);
router.put('/:id/start-investigation', authMiddleware, roleMiddleware(['technical_admin']), ctrl.startInvestigation);
router.patch('/:id/status',            authMiddleware, roleMiddleware(['technical_admin']), ctrl.updateReportStatus);

// Main admin: regional reports
router.get('/region',   authMiddleware, roleMiddleware(['main_admin']), ctrl.getRegionalReports);

// Super admin: all reports
router.get('/all',      authMiddleware, roleMiddleware(['super_admin']), ctrl.getAllReports);

// History: accessible by tech admin, main admin, super admin
router.get('/:id/history', authMiddleware,
  roleMiddleware(['technical_admin', 'main_admin', 'super_admin']),
  ctrl.getReportHistory
);

module.exports = router;
