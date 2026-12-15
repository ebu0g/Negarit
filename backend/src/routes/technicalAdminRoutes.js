const express = require("express");
const router = express.Router();
const technicalAdminController = require("../controllers/technicalAdminController");
const reportController = require("../controllers/reportController");
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware");

const guard = [authMiddleware, roleMiddleware(["technical_admin"])];

// Dashboard
router.get("/dashboard", ...guard, technicalAdminController.getDashboardOverview);

// Reports
router.get("/reports",             ...guard, technicalAdminController.getAssignedReports);
router.patch("/reports/:id/status",...guard, technicalAdminController.updateReportStatus);

// Report history / status tracking timeline
router.get("/reports/:id/history", ...guard, reportController.getReportHistory);

// Settings
router.get("/settings",  ...guard, technicalAdminController.getSettings);
router.put("/settings",  ...guard, technicalAdminController.updateSettings);

module.exports = router;
