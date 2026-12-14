// src/controllers/mainAdminController.js
const { Op } = require('sequelize');
const sequelize = require('../config/db');
const User = require('../models/User');
const Report = require('../models/Report');
const Alert = require('../models/Alert');
const Log = require('../models/Log');
const learningController = require('./learningController');
const alertController = require('./alertController');
const { sendSms } = require('../services/smsService');
const { sendEmail } = require('../services/notificationService');

// --------------------------- MAIN ADMIN DASHBOARD OVERVIEW ---------------------------
exports.getDashboardOverview = async (req, res) => {
  try {
    // 1️⃣ Basic counts
    const [totalUsers, techAdmins, todaysReports] =
      await Promise.all([
        User.count(),
        User.count({ where: { role: "technical_admin" } }),
        Report.count({
          where: {
            created_at: {
              [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)),
            },
          },
        }),
      ]);

// 2️⃣ Alerts (from Alerts table) — just counts
const [highRisk, mediumRisk, safeZones, activeAlerts] = await Promise.all([
  Alert.count({ where: { severity: "High" } }),
  Alert.count({ where: { severity: "Medium" } }),
  Alert.count({ where: { severity: null } }), // safe zones
  Alert.count(), // all active alerts
]);


    // 3️⃣ Recent verified reports (from tech admins)
    const recentReports = await Report.findAll({
      where: { status: "Verified" },
      limit: 5,
      order: [["created_at", "DESC"]],
      attributes: [
        "id",
        "type",
        "urgency",
        "region",
        "city",
        "status",
        "created_at",
      ],
    });

    // 4️⃣ Risk Zone Map (based on alerts)
    // const riskZones = await Alert.getRecent(30); // uses your raw SQL model
    // const safeZones = await Alert.count({ where: { severity: null } });

    //replace it
    const aiPredictions = [
      {
        type: "Flood Risk - Addis Ababa",
        probability: "85%",
        message: "High probability of flooding in next 48 hours",
      },
      {
        type: "Landslide Risk - Jimma",
        message: "High soil saturation detected",
      },
    ];


    // 5️⃣ Combine overview
    const overview = {
      total_users: totalUsers,
      tech_admins: techAdmins,
      todays_reports: todaysReports,
      active_alerts: activeAlerts,
      high_risk_zones: highRisk,
      medium_risk_zones: mediumRisk,
      safe_zones: safeZones,
      aiPredictions,
    };

    return res.json({
      success: true,
      message: "Main admin dashboard overview loaded successfully",
      overview,
      recentReports,
      //riskZones,
    });
  } catch (err) {
    console.error("getDashboardOverview error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to load dashboard overview",
      error: err.message,
    });
  }
};

// --------------------------- USER MANAGEMENT ---------------------------
exports.getAllUsers = async (req, res) => {
  try {
    // Get the logged-in main admin's ID
    const loggedInAdminId = req.user.id;

    // Extract query params
    const { role, status, search } = req.query;
    
    // Build where clause dynamically
    const whereClause = {
      id: { [Op.ne]: loggedInAdminId }, // exclude current main admin
      role: { [Op.in]: ['citizen', 'technical_admin'] } // default roles
    };
    
    
    // --- Role filter ---
    if (role) {
      if (!['citizen', 'technical_admin'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Invalid role filter' });
      }
      whereClause.role = role;
    }

    // Filter by status if provided
    if (status) {
  if (status === 'active') whereClause.status = 'active';
  else if (status === 'suspended') whereClause.status = 'suspended';
}


    // Filter by search (full_name or phone_number or email)
    if (search) {
      whereClause[Op.or] = [
        { full_name: { [Op.iLike]: `%${search}%` } },
        { phone_number: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // ✅ Use the whereClause here
    const users = await User.findAll({
      where: whereClause,
      attributes: [
        'id',
        'full_name',
        'email',
        'phone_number',
        'role',
        'location',
        'created_at',
        'last_active',
        'status'
      ],
      order: [['id', 'ASC']],
    });
    
    // Map is_active to frontend-friendly status
    const formattedUsers = users.map(u => ({
      ...u.toJSON(),
      status: u.status ? 'active' : 'suspended',
      last_active: u.last_active
    }));

    res.json({
      success: true,
      message: 'Filtered user list loaded successfully',
      users: formattedUsers,
    });
  } catch (err) {
    console.error('getAllUsers error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
    });
  }
};


exports.promoteToTechAdmin = async (req, res) => {
  try {
    const { user_id } = req.params;
    const user = await User.findByPk(user_id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    // 🔍 Check if already a technical admin
    if (user.role === 'technical_admin') {
      return res.status(400).json({
        success: false,
        message: 'User is already a Technical Admin'
      });
    }

    user.role = 'technical_admin';
    await user.save();
    res.json({ success: true, message: 'User promoted to Technical Admin', user });
  } catch (err) {
    console.error('promoteToTechAdmin error:', err);
    res.status(500).json({ success: false, message: 'Failed to promote user' });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const { user_id } = req.params;
    const user = await User.findByPk(user_id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.is_active = !user.is_active;
    await user.save();
    res.json({
      success: true,
      message: `User ${user.is_active ? 'reactivated' : 'suspended'} successfully`,
      user,
    });
  } catch (err) {
    console.error('toggleUserStatus error:', err);
    res.status(500).json({ success: false, message: 'Failed to update user status' });
  }
};

exports.getUserHistory = async (req, res) => {
  try {
    const userId = req.params.id;

    // Fetch all logs for this user, most recent first
    const logs = await Log.findAll({
      where: { performed_by: userId },
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      message: `History for user ${userId} loaded successfully`,
      logs
    });
  } catch (err) {
    console.error('getUserHistory error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user history',
      error: err.message
    });
  }
};
 
// --------------------------- REPORTS MANAGEMENT ---------------------------
exports.getAllReports = async (req, res) => {
  try {
    const reports = await Report.findAll({
      include: [
        { 
          model: User, 
          as: 'reporter', 
          attributes: ['id', 'full_name'] 
        },
        { 
          model: User, 
          as: 'verifier', 
          attributes: ['id', 'full_name'] 
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, reports });
  } catch (err) {
    console.error('getAllReports error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch reports', error: err.message });
  }
};


// ---------------------- VERIFY REPORT ----------------------
exports.verifyReport = async (req, res) => {
  try {
    const { report_id } = req.params;
    const report = await Report.findByPk(report_id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    // Update status and save verifier info
    report.status = 'Verified';
    report.verified_by = req.user.id; // tech admin performing verification
    await report.save();

    // Optionally fetch reporter & verifier info to return
    const verifiedReport = await Report.findByPk(report_id, {
      include: [
        { model: User, as: 'reporter', attributes: ['id', 'full_name'] },
        { model: User, as: 'verifier', attributes: ['id', 'full_name'] }
      ]
    });
    
    // Optionally send alert after verification
    if (verifiedReport.reporter) {
      if (verifiedReport.reporter.phone_number) {
        await sendSmsAlert(verifiedReport.reporter.phone_number, `Your report #${verifiedReport.id} status: ${verifiedReport.status}`);
      }
      if (verifiedReport.reporter.email) {
        await sendEmailAlert(
          verifiedReport.reporter.email,
          `Report #${verifiedReport.id} Update`,
          `Status: ${verifiedReport.status}`
        );
      }
    }

    res.json({ success: true, message: 'Report verified successfully', report: verifiedReport });
  } catch (err) {
    console.error('verifyReport error:', err);
    res.status(500).json({ success: false, message: 'Failed to verify report', error: err.message });
  }
};

// --------------------------- ALERTS MANAGEMENT ---------------------------
// Main admin alert calls alertController
exports.sendManualAlert = async (req, res) => {
  return alertController.sendManualAlert(req, res, true); // true = main admin
};

// --------------------------- LEARNING MANAGEMENT ---------------------------
// Delegates to learningController
exports.uploadLearningContent = learningController.createGuide;
exports.getAllLearningContent = learningController.getGuides;
exports.updateLearningContent = learningController.updateGuide;
exports.deleteLearningContent = learningController.deleteGuide;

/// ------------------- UPDATE MAIN ADMIN SETTINGS -------------------
exports.updateSettings = async (req, res) => {
  try {
    const userId = req.user.id; // main admin's ID
    const {
      platform_name,
      emergency_contact_number,
      default_language,
      system_notifications,
      auto_alert_thresholds,
    } = req.body;

    const user = await User.findByPk(userId);
    if (!user)
      return res.status(404).json({ success: false, message: "Main admin not found" });

    if (platform_name) user.platform_name = platform_name;
    if (emergency_contact_number) user.emergency_contact_number = emergency_contact_number;
    if (default_language) user.default_language = default_language;
    if (system_notifications) user.system_notifications = system_notifications;
    if (auto_alert_thresholds) user.auto_alert_thresholds = auto_alert_thresholds;

    await user.save();

    res.json({
      success: true,
      message: "Main admin settings updated successfully",
      user: {
        id: user.id,
        platform_name: user.platform_name,
        emergency_contact_number: user.emergency_contact_number,
        default_language: user.default_language,
        system_notifications: user.system_notifications,
        auto_alert_thresholds: user.auto_alert_thresholds,
      },
    });
  } catch (err) {
    console.error("UpdateMainAdminSettings error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to update main admin settings",
      error: err.message,
    });
  } 
};
