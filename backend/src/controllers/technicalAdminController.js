const Report = require("../models/Report");
const User = require("../models/User");
const Alert = require("../models/Alert");
const { broadcast } = require("../services/notificationService");
const { Op } = require("sequelize");
const ReportHistory = require("../models/ReportHistory");

// ------------------- DASHBOARD OVERVIEW -------------------
exports.getDashboardOverview = async (req, res) => {
  try {
    const techAdminId = req.user.id;

    const assignedReportsCount = await Report.count({
      where: { assigned_admin_id: techAdminId },
    });

    // const urgentReportsCount = await Report.count({
    //   where: {
    //     assigned_admin_id: techAdminId,
    //     urgency: "High",
    //   },
    // });
    
    // --------- Detailed status counts ---------
    const pendingCount = await Report.count({
      where: {
        assigned_admin_id: techAdminId,
        status: "Pending",
      },
    });

    const inProgressCount = await Report.count({
      where: {
        assigned_admin_id: techAdminId,
        status: "Assigned",
      },
    });

    const completedCount = await Report.count({
      where: {
        assigned_admin_id: techAdminId,
        status: "Resolved",
      },
    });

    // --------- Priority reports list ---------
    const highPriorityReports = await Report.findAll({
      where: {
        assigned_admin_id: techAdminId,
        urgency: "High",
      },
      order: [["createdAt", "DESC"]],
      limit: 5,
      attributes: [
        "id",
        "type",
        "urgency",
        "status",
        "description",
        "region",
        "city",
        "createdAt",
      ],
    });

    res.json({
      success: true,
      data: { 
        assignedReportsCount, 
        pendingCount,
        inProgressCount,
        completedCount,
        highPriorityReports, 
      },
    });
  } catch (err) { 
    console.error("DashboardOverview error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard overview",
      error: err.message,
    });
  }
};

// ------------------- GET ASSIGNED REPORTS -------------------
exports.getAssignedReports = async (req, res) => {
  try {
    const techAdminId = req.user.id;

    const reports = await Report.findAll({
      where: { assigned_admin_id: techAdminId },
      order: [["createdAt", "DESC"]],
    });

    res.json({ success: true, reports });
  } catch (err) {
    console.error("GetAssignedReports error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch assigned reports",
      error: err.message,
    });
  }
};

// ------------------- UPDATE REPORT STATUS -------------------
exports.updateReportStatus = async (req, res) => {
  try {
    const techAdminId = req.user.id;
    const reportId = req.params.id;
    const { 
      status, 
      notes, 
      photos, 
      recommendedActions, 
      riskLevel, 
      weatherConditions, 
      estimatedImpact, 
      alertId 
    } = req.body;

    const report = await Report.findByPk(reportId);
    if (!report)
      return res.status(404).json({ success: false, message: "Report not found" });
    if (report.assigned_admin_id !== techAdminId)
      return res.status(403).json({ success: false, message: "Not authorized" });

    if (status) report.status = status;
    if (notes) report.notes = notes;
    if (photos) report.photo_url = photos;
    if (riskLevel) report.urgency = riskLevel;
    if (recommendedActions) report.recommended_actions = recommendedActions;
    if (weatherConditions) report.weather = weatherConditions;
    if (estimatedImpact) report.impact = estimatedImpact;
    if (alertId) report.alert_id = alertId;

    await report.save();

    // // Auto-send alert for severe hazards
    // if (status === "Verified" && report.urgency === "Critical") {
    //   const alertMessage = `Severe hazard reported at ${report.region}/${report.city}. Verify immediately.`;
    //   await Alert.create({
    //     type: "hazard",
    //     severity: "High",
    //     message: alertMessage,
    //     target: report.region,
    //   });
    //   await broadcast(report.region, alertMessage);
    // }

    res.json({ success: true, message: "Report updated successfully", report });
  } catch (err) {
    console.error("UpdateReportStatus error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to update report",
      error: err.message,
    }); 
  }
};

// ------------------- GET TECH ADMIN SETTINGS -------------------
exports.getSettings = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId, {
      attributes: [
        "id",
        "full_name",
        "phone_number",
        "emergency_contact",
        "location",
        "notification_settings"
      ]
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, user });
  } catch (err) {
    console.error("GetSettings error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch settings",
      error: err.message,
    });
  }
};

// ------------------- UPDATE TECH ADMIN SETTINGS -------------------
exports.updateSettings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, location, phone_number, emergency_contact, notification_settings } = req.body;

    const user = await User.findByPk(userId);
    if (!user)
      return res.status(404).json({ success: false, message: "User not found" });

if (full_name) user.full_name = full_name;
if (location) user.location = location;
if (phone_number) user.phone_number = phone_number;
if (emergency_contact) user.emergency_contact = emergency_contact;
if (notification_settings)
  user.notification_settings = notification_settings;

    await user.save();

    res.json({ success: true, message: "Settings updated successfully", user });
  } catch (err) {
    console.error("UpdateSettings error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to update settings",
      error: err.message,
    });
  }
};
