// src/controllers/superAdminController.js
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { Op } = require('sequelize');
const User = require('../models/User');
const Log = require('../models/Log');
const Alert = require('../models/Alert');
const AiPrediction = require('../models/AiPrediction');
const { sendSMS, sendEmail } = require('../services/notificationService');

// ────────────────────────────────────────────────────────────────
// DASHBOARD OVERVIEW
// GET /api/super-admin/dashboard
// ────────────────────────────────────────────────────────────────
exports.getDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      totalMainAdmins,
      totalTechAdmins,
      totalCitizens,
      activeAlerts,
      recentPredictions,
    ] = await Promise.all([
      User.count(),
      User.count({ where: { role: 'main_admin' } }),
      User.count({ where: { role: 'technical_admin' } }),
      User.count({ where: { role: 'citizen' } }),
      Alert.count(),
      AiPrediction.findAll({ order: [['created_at', 'DESC']], limit: 5 }),
    ]);

    return res.json({
      success: true,
      overview: {
        total_users: totalUsers,
        total_main_admins: totalMainAdmins,
        total_technical_admins: totalTechAdmins,
        total_citizens: totalCitizens,
        active_alerts: activeAlerts,
      },
      recent_predictions: recentPredictions,
    });
  } catch (err) {
    console.error('[SuperAdmin] getDashboard error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load dashboard', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// CREATE MAIN ADMIN (Invite by Super Admin)
// POST /api/super-admin/main-admins
// Body: { full_name, phone_number, email, password, region }
// ────────────────────────────────────────────────────────────────
exports.createMainAdmin = async (req, res) => {
  try {
    const { full_name, phone_number, email, password, region } = req.body;
    if (!full_name || !phone_number || !password || !region) {
      return res.status(400).json({ success: false, message: 'full_name, phone_number, password, and region are required' });
    }

    // Format phone
    let formattedPhone = String(phone_number).trim();
    if (formattedPhone.startsWith('0')) formattedPhone = '+251' + formattedPhone.slice(1);

    const existing = await User.findOne({
      where: {
        [Op.or]: [
          { phone_number: formattedPhone },
          ...(email ? [{ email }] : []),
        ],
      },
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Phone number or email already in use' });
    }

    const admin = await User.create({
      full_name,
      phone_number: formattedPhone,
      email: email || null,
      password,                           // hook hashes it
      language: 'English',
      location: { region },
      role: 'main_admin',
      verified: true,
      status: 'active',
    });

    // Audit log
    await Log.create({
      action: 'CREATE_MAIN_ADMIN',
      performed_by: req.user.id,
      meta: { new_admin_id: admin.id, region },
    });

    return res.status(201).json({
      success: true,
      message: `Main Admin created for region: ${region}`,
      admin: {
        id: admin.id,
        full_name: admin.full_name,
        phone_number: admin.phone_number,
        email: admin.email,
        region,
      },
    });
  } catch (err) {
    console.error('[SuperAdmin] createMainAdmin error:', err);
    return res.status(500).json({ success: false, message: 'Failed to create main admin', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// LIST ALL MAIN ADMINS
// GET /api/super-admin/main-admins
// ────────────────────────────────────────────────────────────────
exports.listMainAdmins = async (req, res) => {
  try {
    const admins = await User.findAll({
      where: { role: 'main_admin' },
      attributes: ['id', 'full_name', 'email', 'phone_number', 'location', 'status', 'created_at', 'last_active'],
      order: [['created_at', 'DESC']],
    });
    return res.json({ success: true, mainAdmins: admins });
  } catch (err) {
    console.error('[SuperAdmin] listMainAdmins error:', err);
    return res.status(500).json({ success: false, message: 'Failed to list main admins', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// SUSPEND / REACTIVATE A MAIN ADMIN
// PATCH /api/super-admin/main-admins/:adminId
// Body: { action: 'suspend' | 'reactivate' }
// ────────────────────────────────────────────────────────────────
exports.toggleMainAdmin = async (req, res) => {
  try {
    const { adminId } = req.params;
    const { action } = req.body;

    if (!['suspend', 'reactivate'].includes(action)) {
      return res.status(400).json({ success: false, message: "action must be 'suspend' or 'reactivate'" });
    }

    const admin = await User.findOne({ where: { id: adminId, role: 'main_admin' } });
    if (!admin) return res.status(404).json({ success: false, message: 'Main admin not found' });

    admin.status = action === 'suspend' ? 'suspended' : 'active';
    await admin.save();

    // Audit log
    await Log.create({
      action: action === 'suspend' ? 'SUSPEND_MAIN_ADMIN' : 'REACTIVATE_MAIN_ADMIN',
      performed_by: req.user.id,
      meta: { target_admin_id: admin.id, full_name: admin.full_name },
    });

    return res.json({
      success: true,
      message: `Main admin ${admin.full_name} ${action === 'suspend' ? 'suspended' : 'reactivated'} successfully`,
      admin: { id: admin.id, status: admin.status },
    });
  } catch (err) {
    console.error('[SuperAdmin] toggleMainAdmin error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update main admin', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// RESET MAIN ADMIN PASSWORD
// POST /api/super-admin/main-admins/:adminId/reset-password
// Body: { new_password }
// ────────────────────────────────────────────────────────────────
exports.resetMainAdminPassword = async (req, res) => {
  try {
    const { adminId } = req.params;
    const { new_password } = req.body;
    if (!new_password) return res.status(400).json({ success: false, message: 'new_password required' });

    const admin = await User.findOne({ where: { id: adminId, role: 'main_admin' } });
    if (!admin) return res.status(404).json({ success: false, message: 'Main admin not found' });

    admin.password = new_password; // hook hashes it
    await admin.save();

    await Log.create({
      action: 'RESET_MAIN_ADMIN_PASSWORD',
      performed_by: req.user.id,
      meta: { target_admin_id: admin.id },
    });

    return res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    console.error('[SuperAdmin] resetMainAdminPassword error:', err);
    return res.status(500).json({ success: false, message: 'Failed to reset password', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// AUDIT LOGS
// GET /api/super-admin/audit-logs
// Query: ?limit=50&offset=0
// ────────────────────────────────────────────────────────────────
exports.getAuditLogs = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    const logs = await Log.findAll({
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });

    return res.json({ success: true, logs });
  } catch (err) {
    console.error('[SuperAdmin] getAuditLogs error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch audit logs', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// SYSTEM SETTINGS — read
// GET /api/super-admin/settings
// ────────────────────────────────────────────────────────────────
exports.getSettings = async (req, res) => {
  return res.json({
    success: true,
    settings: {
      node_env: process.env.NODE_ENV || 'development',
      port: process.env.PORT || 5002,
      db_host: process.env.DB_HOST,
      db_name: process.env.DB_NAME,
      weather_api: process.env.WEATHER_API_BASE,
      earthquake_api: process.env.EARTHQUAKE_API_BASE,
    },
  });
};

// ────────────────────────────────────────────────────────────────
// AI PREDICTIONS — oversight
// GET /api/super-admin/predictions
// ────────────────────────────────────────────────────────────────
exports.getPredictions = async (req, res) => {
  try {
    const predictions = await AiPrediction.findAll({
      order: [['created_at', 'DESC']],
      limit: 100,
    });
    return res.json({ success: true, predictions });
  } catch (err) {
    console.error('[SuperAdmin] getPredictions error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch predictions', error: err.message });
  }
};
