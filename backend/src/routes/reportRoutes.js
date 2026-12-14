const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware");

// Citizen submits report
router.post("/", authMiddleware, roleMiddleware(["citizen"]), reportController.submitReport);

// Tech admin views assigned reports
router.get("/assigned", authMiddleware, roleMiddleware(["technical_admin"]), reportController.getAssignedReports);

// Tech admin updates report status
router.patch("/:id/status", authMiddleware, roleMiddleware(["technical_admin"]), reportController.updateReportStatus);
router.put("/:id/start-investigation", authMiddleware, roleMiddleware(["technical_admin"]), reportController.startInvestigation);

// Main admin views reports in their region
router.get("/region", authMiddleware, roleMiddleware(["main_admin"]), reportController.getRegionalReports);
 
// Super admin views all reports
router.get("/all", authMiddleware, roleMiddleware(["super_admin"]), reportController.getAllReports);

module.exports = router;
