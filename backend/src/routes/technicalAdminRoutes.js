const express = require("express");
const router = express.Router();

const multer = require("multer");
const upload = multer({ limits: { fileSize: 5 * 1024 * 1024 } });

const technicalAdminController = require("../controllers/technicalAdminController");
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware");

// ------------------- DASHBOARD OVERVIEW -------------------
router.get(
  "/dashboard",
  authMiddleware,
  roleMiddleware(["technical_admin"]),
  technicalAdminController.getDashboardOverview
);

// ------------------- ASSIGNED REPORTS -------------------
router.get(
  "/reports",
  authMiddleware,
  roleMiddleware(["technical_admin"]),
  technicalAdminController.getAssignedReports
);

// ------------------- UPDATE REPORT STATUS -------------------
router.patch(
  "/reports/:id/status",
  authMiddleware,
  roleMiddleware(["technical_admin"]),
  technicalAdminController.updateReportStatus
);

// ------------------- UPDATE SETTINGS -------------------
router.get(
  "/settings",
  authMiddleware,
  roleMiddleware(["technical_admin"]),
  technicalAdminController.getSettings
);

router.put(
  "/settings",
  authMiddleware,
  roleMiddleware(["technical_admin"]),
  technicalAdminController.updateSettings
);

module.exports = router;
