// src/controllers/alertController.js
const { Op, Sequelize } = require('sequelize');
const cron = require('node-cron');
const axios = require('axios');
const Alert = require('../models/Alert');
const User = require('../models/User');
const Log = require('../models/Log');
const { sendSMS } = require('../services/notificationService');

// ── Helper: geocode a region/city name via Nominatim
async function getLatLng(placeName) {
  try {
    const res = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: { q: `${placeName}, Ethiopia`, format: 'json', limit: 1 },
      headers: { 'User-Agent': 'Negarit-DisasterApp/1.0' },
    });
    if (!res.data?.length) return { lat: null, lng: null };
    return { lat: parseFloat(res.data[0].lat), lng: parseFloat(res.data[0].lon) };
  } catch {
    return { lat: null, lng: null };
  }
}

// ────────────────────────────────────────────────────────────────
// SEND MANUAL ALERT
// POST /api/alerts/manual  (also mounted at POST /api/main-admin/alerts/send)
// Requires role: main_admin or super_admin
// Body: { type, severity, message, targets, scheduleAt? }
//   targets: { region?, city?, woreda?, kebele? } | 'all' | Array of those
// ────────────────────────────────────────────────────────────────
exports.sendManualAlert = async (req, res) => {
  try {
    const sender = req.user;

    if (!['main_admin', 'super_admin'].includes(sender.role)) {
      return res.status(403).json({ success: false, message: 'Only main_admin or super_admin can send alerts' });
    }

    const { type, severity, message, targets, scheduleAt } = req.body;
    if (!type || !severity || !message || !targets) {
      return res.status(400).json({ success: false, message: 'type, severity, message, and targets are required' });
    }

    // Normalise targets to an array
    let targetList;
    if (targets === 'all') {
      targetList = ['all'];
    } else if (Array.isArray(targets)) {
      targetList = targets;
    } else if (typeof targets === 'object') {
      targetList = [targets];
    } else {
      return res.status(400).json({ success: false, message: 'targets must be "all", an object, or an array' });
    }

    // ── Core send logic
    const sendNow = async () => {
      const results = [];

      for (const target of targetList) {
        const targetJson = target === 'all' ? null : (typeof target === 'string' ? { region: target } : target);

        // Geocode for map display
        const { lat, lng } = await getLatLng(targetJson?.region || 'Ethiopia');

        // Create Alert record
        const alert = await Alert.create({
          type,
          severity,
          message,
          target: targetJson,
          sent_by: sender.id,
          lat,
          lng,
        });

        // Find citizens to notify
        let whereClause = { role: 'citizen', verified: true, status: 'active' };

        if (targetJson) {
          const locConditions = [];
          for (const key of ['region', 'city', 'woreda', 'kebele']) {
            if (targetJson[key]) {
              locConditions.push(
                Sequelize.where(Sequelize.json(`location.${key}`), targetJson[key])
              );
            }
          }
          if (locConditions.length) {
            whereClause[Op.and] = locConditions;
          }
        }

        const recipients = await User.findAll({ where: whereClause });

        // Broadcast SMS
        let successCount = 0;
        let failedCount = 0;
        for (const user of recipients) {
          if (user.phone_number) {
            const r = await sendSMS(user.phone_number, `[${type.toUpperCase()} ALERT] ${message}`);
            r.success ? successCount++ : failedCount++;
          }
        }

        // Audit log
        await Log.create({
          action: 'SEND_ALERT',
          performed_by: sender.id,
          meta: { alert_id: alert.id, type, severity, target: targetJson, successCount, failedCount },
        });

        results.push({ alert, successCount, failedCount });
      }

      return results;
    };

    // ── Schedule or send immediately
    if (scheduleAt) {
      const date = new Date(scheduleAt);
      if (isNaN(date.getTime()) || date <= new Date()) {
        return res.status(400).json({ success: false, message: 'scheduleAt must be a valid future date-time' });
      }

      const cronTime = `${date.getMinutes()} ${date.getHours()} ${date.getDate()} ${date.getMonth() + 1} *`;
      cron.schedule(cronTime, async () => {
        console.log(`[Scheduler] Executing scheduled alert at ${new Date().toISOString()}`);
        await sendNow();
      });

      return res.json({
        success: true,
        message: `Alert scheduled for ${date.toISOString()}`,
      });
    }

    const results = await sendNow();
    const totalSuccess = results.reduce((s, r) => s + r.successCount, 0);
    const totalFailed  = results.reduce((s, r) => s + r.failedCount, 0);

    return res.json({
      success: true,
      message: `Alert sent — ${totalSuccess} delivered, ${totalFailed} failed`,
      results,
    });
  } catch (err) {
    console.error('[Alert] sendManualAlert error:', err);
    return res.status(500).json({ success: false, message: 'Failed to send alert', error: err.message });
  }
};

// ────────────────────────────────────────────────────────────────
// GET ALERTS
// GET /api/alerts
// Admins: all alerts; Citizens: filtered by their location
// ────────────────────────────────────────────────────────────────
exports.getAlerts = async (req, res) => {
  try {
    const user = req.user;
    let alerts;

    if (['super_admin', 'main_admin', 'technical_admin'].includes(user.role)) {
      alerts = await Alert.findAll({ order: [['created_at', 'DESC']] });
    } else {
      // Citizens: match their location against alert targets
      const whereClause = {
        [Op.or]: [{ target: null }],
      };

      if (user.location && typeof user.location === 'object') {
        for (const key of ['region', 'city', 'woreda', 'kebele']) {
          if (user.location[key]) {
            whereClause[Op.or].push(
              Sequelize.where(Sequelize.json(`target.${key}`), user.location[key])
            );
          }
        }
      }

      alerts = await Alert.findAll({
        where: whereClause,
        order: [['created_at', 'DESC']],
      });
    }

    return res.json({ success: true, alerts });
  } catch (err) {
    console.error('[Alert] getAlerts error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch alerts', error: err.message });
  }
};
