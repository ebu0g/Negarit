// src/controllers/mainAdminController.js
const { Op } = require('sequelize');
const User = require('../models/User');
const Report = require('../models/Report');
const Alert = require('../models/Alert');
const Log = require('../models/Log');
const AiPrediction = require('../models/AiPrediction');
const learningController = require('./learningController');
const alertController = require('./alertController');
const { sendSMS, sendEmail } = require('../services/notificationService');

// ────────────────────────────────────────────────────────────────
// DASHBOARD OVERVIEW
// GET /api/main-admin/dashboard
// ────────────────────────────────────────────────────────────────
exports.getDashboardOverview = async (req, res) => {
  try {
    const [
      totalUsers,
      techAdmins,
      todaysReports,
      highRisk,
      mediumRisk,
      activeAlerts,
    ] = await Promise.all([
      User.count({ where: { role: { [Op.in]: ['citizen', 'technical_admin'] } } }),
      User.count({ where: { role: 'technical_admin' } }),
      Report.count({
        where: { created_at: { [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)) } },
      }),
      Alert.count({ where: { severity: 'High' } }),
      Alert.count({ where: { severity: 'Medium' } }),
      Alert.count(),
    ]);

    const recentReports = await Report.findAll({
      where: { status: 'Verified' },
      limit: 5,
      order: [['created_at', 'DESC']],
      attributes: ['id', 'type', 'urgency', 'region', 'city', 'status', 'created_at'],
    });

    // Latest AI predictions
    const aiPredictions = await AiPrediction.findAll({
      order: [['created_at', 'DESC']],
      limit: 5,
    });

    return res.json({
      success: true,
      overview: {
        total_users: totalUsers,
        tech_admins: techAdmins,
        todays_reports: todaysReports,
        active_alerts: activeAlerts,
        high_risk_zones: highRisk,
        medium_risk_zones: mediumRisk,
      },
      recentReports,
      aiPredictions,
    });
  } catch (err) {
    console.error('[MainAdmin] getDashboardOverview error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load dashboard', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// USER MANAGEMENT
// GET /api/main-admin/users
// Query: ?role=citizen|technical_admin, ?status=active|suspended, ?search=
// ────────────────────────────────────────────────────────────────
exports.getAllUsers = async (req, res) => {
  try {
    const loggedInAdminId = req.user.id;
    const { role, status, search } = req.query;

    const where = {
      id: { [Op.ne]: loggedInAdminId },
      role: { [Op.in]: ['citizen', 'technical_admin'] },
    };

    if (role && ['citizen', 'technical_admin'].includes(role)) {
      where.role = role;
    }
    if (status && ['active', 'suspended', 'deactivated'].includes(status)) {
      where.status = status;
    }
    if (search) {
      where[Op.or] = [
        { full_name: { [Op.iLike]: `%${search}%` } },
        { phone_number: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const users = await User.findAll({
      where,
      attributes: [
        'id', 'full_name', 'email', 'phone_number',
        'role', 'location', 'status', 'created_at', 'last_active',
      ],
      order: [['id', 'ASC']],
    });

    return res.json({ success: true, users });
  } catch (err) {
    console.error('[MainAdmin] getAllUsers error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch users', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// PROMOTE CITIZEN → TECHNICAL ADMIN
// PATCH /api/main-admin/users/:user_id/promote
// ────────────────────────────────────────────────────────────────
exports.promoteToTechAdmin = async (req, res) => {
  try {
    const { user_id } = req.params;
    const user = await User.findByPk(user_id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'technical_admin') {
      return res.status(400).json({ success: false, message: 'User is already a Technical Admin' });
    }
    if (user.role !== 'citizen') {
      return res.status(400).json({ success: false, message: 'Only citizens can be promoted to Technical Admin' });
    }

    user.role = 'technical_admin';
    await user.save();

    await Log.create({
      action: 'PROMOTE_TO_TECH_ADMIN',
      performed_by: req.user.id,
      meta: { promoted_user_id: user.id, full_name: user.full_name },
    });

    return res.json({ success: true, message: 'User promoted to Technical Admin', user });
  } catch (err) {
    console.error('[MainAdmin] promoteToTechAdmin error:', err);
    return res.status(500).json({ success: false, message: 'Failed to promote user', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// SUSPEND / REACTIVATE USER
// PATCH /api/main-admin/users/:user_id/toggle-status
// Body: { action: 'suspend' | 'reactivate' }
// ────────────────────────────────────────────────────────────────
exports.toggleUserStatus = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { action } = req.body;

    if (!['suspend', 'reactivate'].includes(action)) {
      return res.status(400).json({ success: false, message: "action must be 'suspend' or 'reactivate'" });
    }

    const user = await User.findByPk(user_id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.status = action === 'suspend' ? 'suspended' : 'active';
    await user.save();

    await Log.create({
      action: action === 'suspend' ? 'SUSPEND_USER' : 'REACTIVATE_USER',
      performed_by: req.user.id,
      meta: { target_user_id: user.id, full_name: user.full_name },
    });

    return res.json({
      success: true,
      message: `User ${user.full_name} ${action === 'suspend' ? 'suspended' : 'reactivated'} successfully`,
      user: { id: user.id, status: user.status },
    });
  } catch (err) {
    console.error('[MainAdmin] toggleUserStatus error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update user status', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// USER HISTORY (audit logs for a user)
// GET /api/main-admin/users/:id/history
// ────────────────────────────────────────────────────────────────
exports.getUserHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const logs = await Log.findAll({
      where: { performed_by: id },
      order: [['created_at', 'DESC']],
    });
    return res.json({ success: true, logs });
  } catch (err) {
    console.error('[MainAdmin] getUserHistory error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch user history', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// MANUALLY ASSIGN REPORT TO A TECH ADMIN
// PATCH /api/main-admin/reports/:report_id/assign
// Body: { admin_id }
// ────────────────────────────────────────────────────────────────
exports.assignReport = async (req, res) => {
  try {
    const { report_id } = req.params;
    const { admin_id } = req.body;
    if (!admin_id) return res.status(400).json({ success: false, message: 'admin_id is required' });

    const report = await Report.findByPk(report_id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    const admin = await User.findOne({ where: { id: admin_id, role: 'technical_admin' } });
    if (!admin) return res.status(404).json({ success: false, message: 'Technical admin not found' });

    report.assigned_admin_id = admin_id;
    report.status = 'Assigned';
    await report.save();

    await Log.create({
      action: 'MANUAL_ASSIGN_REPORT',
      performed_by: req.user.id,
      meta: { report_id: report.id, assigned_to: admin_id },
    });

    // Notify admin
    if (admin.phone_number) {
      await sendSMS(admin.phone_number,
        `[Negarit] Report #${report.id} manually assigned to you by Main Admin. Check your inbox.`
      );
    }

    return res.json({
      success: true,
      message: `Report #${report_id} assigned to ${admin.full_name}`,
      report,
    });
  } catch (err) {
    console.error('[MainAdmin] assignReport error:', err);
    return res.status(500).json({ success: false, message: 'Failed to assign report', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// ALL REPORTS
// GET /api/main-admin/reports
// ────────────────────────────────────────────────────────────────
exports.getAllReports = async (req, res) => {
  try {
    const reports = await Report.findAll({
      include: [
        { model: User, as: 'reporter', attributes: ['id', 'full_name'] },
        { model: User, as: 'verifier', attributes: ['id', 'full_name'] },
        { model: User, as: 'assignedAdmin', attributes: ['id', 'full_name'] },
      ],
      order: [['created_at', 'DESC']],
    });
    return res.json({ success: true, reports });
  } catch (err) {
    console.error('[MainAdmin] getAllReports error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch reports', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// VERIFY REPORT
// PATCH /api/main-admin/reports/:report_id/verify
// ────────────────────────────────────────────────────────────────
exports.verifyReport = async (req, res) => {
  try {
    const { report_id } = req.params;
    const report = await Report.findByPk(report_id, {
      include: [{ model: User, as: 'reporter', attributes: ['id', 'full_name', 'phone_number', 'email'] }],
    });
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    report.status = 'Verified';
    report.verified_by_admin_id = req.user.id;
    await report.save();

    // Notify reporter
    if (report.reporter) {
      const msg = `[Negarit] Your report #${report.id} (${report.type}) has been verified.`;
      if (report.reporter.phone_number) {
        await sendSMS(report.reporter.phone_number, msg);
      }
      if (report.reporter.email) {
        await sendEmail(
          report.reporter.email,
          `Report #${report.id} Verified`,
          `<p>${msg}</p>`
        );
      }
    }

    await Log.create({
      action: 'VERIFY_REPORT',
      performed_by: req.user.id,
      meta: { report_id: report.id },
    });

    return res.json({ success: true, message: 'Report verified', report });
  } catch (err) {
    console.error('[MainAdmin] verifyReport error:', err);
    return res.status(500).json({ success: false, message: 'Failed to verify report', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// MANUAL ALERT — delegates to alertController
// POST /api/main-admin/alerts/send
// ────────────────────────────────────────────────────────────────
exports.sendManualAlert = alertController.sendManualAlert;

// ────────────────────────────────────────────────────────────────
// LEARNING CONTENT — delegates to learningController
// ────────────────────────────────────────────────────────────────
exports.uploadLearningContent  = learningController.createGuide;
exports.getAllLearningContent   = learningController.getGuides;
exports.updateLearningContent   = learningController.updateGuide;
exports.deleteLearningContent   = learningController.deleteGuide;

// ────────────────────────────────────────────────────────────────
// SETTINGS (profile + notification preferences)
// GET  /api/main-admin/settings
// PUT  /api/main-admin/settings
// ────────────────────────────────────────────────────────────────
exports.getSettings = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: [
        'id', 'full_name', 'email', 'phone_number',
        'language', 'location', 'notification_settings',
      ],
    });
    if (!user) return res.status(404).json({ success: false, message: 'Admin not found' });
    return res.json({ success: true, settings: user });
  } catch (err) {
    console.error('[MainAdmin] getSettings error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch settings', error: err.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'Admin not found' });

    const { full_name, language, emergency_contact, notification_settings } = req.body;
    if (full_name)              user.full_name = full_name;
    if (language)               user.language = language;
    if (emergency_contact)      user.emergency_contact = emergency_contact;
    if (notification_settings)  user.notification_settings = notification_settings;

    await user.save();
    return res.json({ success: true, message: 'Settings updated', user });
  } catch (err) {
    console.error('[MainAdmin] updateSettings error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update settings', error: err.message });
  }
};
