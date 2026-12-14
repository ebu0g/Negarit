// src/controllers/reportController.js
const { QueryTypes } = require('sequelize');
const sequelize = require('../config/db');
const Report = require('../models/Report');
const User = require('../models/User');
const { assignReportToTechAdmin } = require('../services/assignmentService');

// ---------------------- CITIZEN: Submit a report ----------------------
exports.submitReport = async (req, res) => {
  try {
    const { type, description, urgency, region, city, woreda, kebele, photo_url } = req.body;
    const reporter_id = req.user.id;

    // Validate required fields
    if (!type || !description || !region || !city) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      });
    }

    // ------------------ Map to Postgres enums ------------------
    const typeMap = {
      flood: 'Flood',
      earthquake: 'Earthquake',
      landslide: 'Landslide',
      fire: 'Fire',
      road: 'Road',
      building: 'Building',
      other: 'Other',
    };

    const urgencyMap = {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
    };

    const dbType = typeMap[type.toLowerCase()];
    const dbUrgency = urgency ? urgencyMap[urgency.toLowerCase()] : null;

    if (!dbType) {
      return res.status(400).json({ success: false, message: 'Invalid report type' });
    }

    if (urgency && !dbUrgency) {
      return res.status(400).json({ success: false, message: 'Invalid urgency level' });
    }

    // Create the report using Sequelize
    const report = await Report.create({
      type: dbType,
      description,
      urgency: dbUrgency,
      status: 'Pending',
      region,
      city,
      woreda,
      kebele,
      photo_url: photo_url || null,
      reporter_id,
    });

    // Auto-assign technical admin based on region
    await assignReportToTechAdmin(report);

    // Update last_active for the reporter
    const user = await User.findByPk(reporter_id);
    user.last_active = new Date();
    await user.save();
    
    const assignedAdmin = await User.findByPk(report.assigned_admin_id);


      res.json({
      success: true,
      message: 'Report submitted successfully',
      report,
      assigned_admin: assignedAdmin
        ? { id: assignedAdmin.id, full_name: assignedAdmin.full_name, email: assignedAdmin.email }
        : null,
    });
  } catch (err) {
    console.error('SubmitReport error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to submit report',
      error: err.message,
    });
  }
};
 
// ---------------------- TECH ADMIN: View assigned reports ----------------------
exports.getAssignedReports = async (req, res) => {
  try {
    const admin_id = req.user.id;

    const reports = await sequelize.query(
      `SELECT * FROM reports WHERE assigned_admin_id = :admin_id ORDER BY created_at DESC`,
      {
        replacements: { admin_id },
        type: QueryTypes.SELECT,
      }
    );

    res.json({ success: true, reports });
  } catch (err) {
    console.error('GetAssignedReports error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch assigned reports' });
  }
};

// ---------------------- MAIN ADMIN: View all reports in region ----------------------
exports.getRegionalReports = async (req, res) => {
  try {
    const { region } = req.user.location || req.user;

    const reports = await sequelize.query(
      `SELECT * FROM reports WHERE region = :region ORDER BY created_at DESC`,
      {
        replacements: { region },
        type: QueryTypes.SELECT,
      }
    );

    res.json({ success: true, reports });
  } catch (err) {
    console.error('GetRegionalReports error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch regional reports' });
  }
};

// ---------------------- TECH ADMIN: Start investigation ----------------------
exports.startInvestigation = async (req, res) => {
  try {
    const reportId = req.params.id;
    const report = await Report.findByPk(reportId);

    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    report.status = "In Progress"; // or "Assigned", if you prefer that wording
    await report.save();

    res.json({ success: true, message: "Investigation started", report });
  } catch (err) {
    console.error("startInvestigation error:", err);
    res.status(500).json({ success: false, message: "Failed to start investigation" });
  }
};

// ---------------------- TECH ADMIN: Update report status ----------------------
exports.updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const admin_id = req.user.id;

    const validStatuses = ['Assigned', 'Verified', 'Partial', 'Safe', 'Resolved'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const [result] = await sequelize.query(
      `
      UPDATE reports
      SET status = :status, notes = :notes, assigned_admin_id = :admin_id, updated_at = NOW()
      WHERE id = :id
      RETURNING *
      `,
      {
        replacements: { status, notes, admin_id, id },
        type: QueryTypes.UPDATE,
      }
    );

    if (!result) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    res.json({ success: true, message: 'Report status updated', report: result });
  } catch (err) {
    console.error('UpdateReportStatus error:', err);
    res.status(500).json({ success: false, message: 'Failed to update report status' });
  }
};

// ---------------------- SUPER ADMIN: View all reports nationwide ----------------------
exports.getAllReports = async (req, res) => {
  try {
    const reports = await sequelize.query(`SELECT * FROM reports ORDER BY created_at DESC`, {
      type: QueryTypes.SELECT,
    });
    res.json({ success: true, reports });
  } catch (err) {
    console.error('GetAllReports error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch reports' });
  }
};
