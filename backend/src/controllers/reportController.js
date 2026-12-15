// src/controllers/reportController.js
const { Op } = require('sequelize');
const Report = require('../models/Report');
const User = require('../models/User');
const Log = require('../models/Log');
const ReportHistory = require('../models/ReportHistory');
const { assignReportToTechAdmin } = require('../services/assignmentService');

// ────────────────────────────────────────────────────────────────
// CITIZEN: Submit a report
// POST /api/reports
// ────────────────────────────────────────────────────────────────
exports.submitReport = async (req, res) => {
  try {
    const { type, description, urgency, region, city, woreda, kebele, photo_url } = req.body;
    const reporter_id = req.user.id;

    if (!type || !description || !region || !city) {
      return res.status(400).json({ success: false, message: 'type, description, region, and city are required' });
    }

    // Normalise enum values
    const typeMap = {
      flood: 'Flood', earthquake: 'Earthquake', landslide: 'Landslide',
      fire: 'Fire', other: 'Other',
    };
    const urgencyMap = { low: 'low', medium: 'medium', high: 'high', critical: 'critical' };

    const dbType    = typeMap[String(type).toLowerCase()];
    const dbUrgency = urgency ? urgencyMap[String(urgency).toLowerCase()] : 'low';

    if (!dbType) {
      return res.status(400).json({ success: false, message: `Invalid type. Use: ${Object.keys(typeMap).join(', ')}` });
    }

    const report = await Report.create({
      type: dbType,
      description,
      urgency: dbUrgency,
      status: 'Pending',
      region,
      city,
      woreda: woreda || null,
      kebele: kebele || null,
      photo_url: photo_url || [],
      reporter_id,
    });

    // Record history
    await ReportHistory.create({
      report_id: report.id,
      action: 'SUBMITTED',
      performed_by: String(reporter_id),
      notes: `Report submitted by citizen #${reporter_id}`,
    });

    // Auto-assign to a technical admin
    await assignReportToTechAdmin(report);

    // Update citizen's last_active
    await User.update({ last_active: new Date() }, { where: { id: reporter_id } });

    const assignedAdmin = report.assigned_admin_id
      ? await User.findByPk(report.assigned_admin_id, { attributes: ['id', 'full_name', 'email'] })
      : null;

    return res.status(201).json({
      success: true,
      message: 'Report submitted successfully',
      report,
      assigned_admin: assignedAdmin,
    });
  } catch (err) {
    console.error('[Report] submitReport error:', err);
    return res.status(500).json({ success: false, message: 'Failed to submit report', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// CITIZEN: Get own reports
// GET /api/reports/mine
// ────────────────────────────────────────────────────────────────
exports.getMyReports = async (req, res) => {
  try {
    const reports = await Report.findAll({
      where: { reporter_id: req.user.id },
      order: [['created_at', 'DESC']],
    });
    return res.json({ success: true, reports });
  } catch (err) {
    console.error('[Report] getMyReports error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch reports', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// TECH ADMIN: View assigned reports
// GET /api/reports/assigned
// ────────────────────────────────────────────────────────────────
exports.getAssignedReports = async (req, res) => {
  try {
    const reports = await Report.findAll({
      where: { assigned_admin_id: req.user.id },
      include: [{ model: User, as: 'reporter', attributes: ['id', 'full_name', 'phone_number'] }],
      order: [['created_at', 'DESC']],
    });
    return res.json({ success: true, reports });
  } catch (err) {
    console.error('[Report] getAssignedReports error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch assigned reports', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// TECH ADMIN: Start investigation
// PUT /api/reports/:id/start-investigation
// ────────────────────────────────────────────────────────────────
exports.startInvestigation = async (req, res) => {
  try {
    const report = await Report.findByPk(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    if (report.assigned_admin_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorised' });
    }

    report.status = 'In Progress';
    await report.save();

    await ReportHistory.create({
      report_id: report.id,
      action: 'IN_PROGRESS',
      performed_by: String(req.user.id),
      notes: 'Investigation started',
    });

    return res.json({ success: true, message: 'Investigation started', report });
  } catch (err) {
    console.error('[Report] startInvestigation error:', err);
    return res.status(500).json({ success: false, message: 'Failed to start investigation', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// TECH ADMIN: Update report status
// PATCH /api/reports/:id/status
// ────────────────────────────────────────────────────────────────
exports.updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const validStatuses = ['Assigned', 'In Progress', 'Verified', 'Partial', 'Safe', 'Resolved'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Use: ${validStatuses.join(', ')}` });
    }

    const report = await Report.findByPk(id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    if (report.assigned_admin_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorised' });
    }

    report.status = status;
    if (notes) report.notes = notes;
    await report.save();

    await ReportHistory.create({
      report_id: report.id,
      action: `STATUS_UPDATED_TO_${status.toUpperCase().replace(/ /g, '_')}`,
      performed_by: String(req.user.id),
      notes: notes || null,
    });

    return res.json({ success: true, message: 'Report status updated', report });
  } catch (err) {
    console.error('[Report] updateReportStatus error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update status', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// MAIN ADMIN: Regional reports
// GET /api/reports/region
// ────────────────────────────────────────────────────────────────
exports.getRegionalReports = async (req, res) => {
  try {
    const region = req.user.location?.region;
    if (!region) {
      return res.status(400).json({ success: false, message: 'Admin has no region configured in their profile' });
    }

    const reports = await Report.findAll({
      where: { region },
      include: [
        { model: User, as: 'reporter',      attributes: ['id', 'full_name'] },
        { model: User, as: 'assignedAdmin', attributes: ['id', 'full_name'] },
      ],
      order: [['created_at', 'DESC']],
    });

    return res.json({ success: true, reports });
  } catch (err) {
    console.error('[Report] getRegionalReports error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch regional reports', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// SUPER ADMIN: All reports nationwide
// GET /api/reports/all
// ────────────────────────────────────────────────────────────────
exports.getAllReports = async (req, res) => {
  try {
    const reports = await Report.findAll({
      include: [
        { model: User, as: 'reporter',      attributes: ['id', 'full_name'] },
        { model: User, as: 'assignedAdmin', attributes: ['id', 'full_name'] },
      ],
      order: [['created_at', 'DESC']],
    });
    return res.json({ success: true, reports });
  } catch (err) {
    console.error('[Report] getAllReports error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch all reports', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// ANY ADMIN: Get report history timeline
// GET /api/reports/:id/history
// ────────────────────────────────────────────────────────────────
exports.getReportHistory = async (req, res) => {
  try {
    const report = await Report.findByPk(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    const history = await ReportHistory.findAll({
      where: { report_id: req.params.id },
      order: [['timestamp', 'ASC']],
    });

    return res.json({ success: true, history });
  } catch (err) {
    console.error('[Report] getReportHistory error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch history', error: err.message });
  }
};
