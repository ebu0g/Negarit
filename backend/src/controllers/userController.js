// src/controllers/userController.js
const bcrypt = require('bcrypt');
const { Op, Sequelize } = require('sequelize');
const User = require('../models/User');
const Alert = require('../models/Alert');
const Report = require('../models/Report');

exports.getCitizenDashboard = async (req, res) => {
  try {
    const userId = req.user.id; // JWT middleware sets req.user
    const user = await User.findByPk(userId, { attributes: ['location'] });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const region = user.location?.region || null;
    const zone = user.location?.zone || null;

    // Fetch alerts relevant to user's location
    const alerts = await Alert.findAll({
      where: {
        [Op.or]: [
          region ? Sequelize.where(Sequelize.json('target.region'), region) : null,
          zone ? Sequelize.where(Sequelize.json('target.zone'), zone) : null
        ].filter(Boolean)
      },
      order: [['created_at', 'DESC']],
      limit: 3
    });

    // Determine area status
    let areaStatus = 'Safe'; // default
    if (alerts.some(a => a.severity === 'High')) {
      areaStatus = 'High';
    } else if (alerts.some(a => a.severity === 'Medium')) {
      areaStatus = 'Medium';
    }

    // Count reports sent by this user
    const reportsSentCount = await Report.count({ where: { reporter_id: userId } });

        // Format alerts for frontend
    const formattedAlerts = alerts.map(a => ({
      id: a.id,
      type: a.type,
      severity: a.severity,
      location: a.target?.city || 'Unknown', // ensure frontend sees a location
      created_at: a.created_at
    }));

    res.json({
      success: true,
      dashboard: {
        user: {
          location:  {
            full: [
              user.location?.city,
              user.location?.woreda,
              user.location?.zone,
              user.location?.kebele
            ].filter(Boolean).join(', ') || 'Unknown location'
          },
          areaStatus
        },
        stats: {
          activeAlerts: alerts.length,
          reportsSent: reportsSentCount
        },
        recentAlerts: formattedAlerts
      }
    });
  } catch (err) {
    console.error('GetCitizenDashboard error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard', error: err.message });
  }
};

// Citizen All Alerts
exports.getAllAlerts = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId, { attributes: ['location'] });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const region = user.location?.region || null;
    const zone = user.location?.zone || null;

    // Fetch all alerts for user's region/zone
    const alerts = await Alert.findAll({
      where: {
        [Op.or]: [
          region ? Sequelize.where(Sequelize.json('target.region'), region) : null,
          zone ? Sequelize.where(Sequelize.json('target.zone'), zone) : null
        ].filter(Boolean)
      },
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      alerts
    });
  } catch (err) {
    console.error('GetAllAlerts error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch alerts', error: err.message });
  }
};

// ------------------- UPDATE MY PROFILE -------------------
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, phone_number, email, location, language, emergency_contact } = req.body;

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Update basic info
    if (full_name) user.full_name = full_name;
    if (phone_number) user.phone_number = phone_number;
    if (email) user.email = email;
    if (location) user.location = location;
    if (language) user.language = language;
    if (emergency_contact) user.emergency_contact = emergency_contact;

    await user.save();
    res.json({ success: true, message: 'Profile updated successfully', user });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ success: false, message: 'Failed to update profile', error: err.message });
  }
};

// ------------------- CHANGE PASSWORD -------------------
exports.changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword)
      return res.status(400).json({ success: false, message: 'Current and new password are required' });

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Current password is incorrect' });

    // ✅ Only assign the new password; let beforeUpdate hook hash it
    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password changed successfully. Use new password to login.' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Failed to change password', error: err.message });
  }
};

// ------------------- MANAGE NOTIFICATION SETTINGS -------------------
exports.updateNotificationSettings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { notifications_enabled, sms_alerts, email_alerts, voice_alerts } = req.body;

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Add notification preferences column in DB: JSON field or separate columns
    user.notification_settings = {
      notifications_enabled: notifications_enabled ?? user.notification_settings?.notifications_enabled ?? true,
      sms_alerts: sms_alerts ?? user.notification_settings?.sms_alerts ?? true,
      email_alerts: email_alerts ?? user.notification_settings?.email_alerts ?? false,
      voice_alerts: voice_alerts ?? user.notification_settings?.voice_alerts ?? false
    };

    await user.save();
    res.json({ success: true, message: 'Notification settings updated', notification_settings: user.notification_settings });
  } catch (err) {
    console.error('Notification update error:', err);
    res.status(500).json({ success: false, message: 'Failed to update notification settings', error: err.message });
  }
};

// ------------------- DELETE MY ACCOUNT -------------------
exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await user.destroy();
    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (err) {
    console.error('Delete account error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete account', error: err.message });
  }
};
