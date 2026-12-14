// src/controllers/alertController.js
const sequelize = require('../config/db');
const { Op, Sequelize, QueryTypes } = require('sequelize');
const { broadcast } = require('../services/notificationService');
const User = require('../models/User');
const Log = require('../models/Log');
const Alert = require('../models/Alert');
const axios = require('axios');
const cron = require('node-cron');

// ------------------- Helper: Get lat/lng from place -------------------
async function getLatLng(placeName) {
  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: `${placeName}, Ethiopia`,
        format: 'json',
        limit: 1
      }
    });
    if (!response.data || response.data.length === 0) return { lat: null, lng: null };
    const { lat, lon } = response.data[0];
    return { lat: parseFloat(lat), lng: parseFloat(lon) };
  } catch (err) {
    console.error('Geocoding error:', err.message);
    return { lat: null, lng: null };
  }
}

// ------------------- SEND MANUAL ALERT -------------------
exports.sendManualAlert = async (req, res) => {
  try {
    const sender = req.user;
    if (!sender || !sender.id) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    
    // ------------------- Role check -------------------
    if (sender.role !== 'main_admin') {
      return res.status(403).json({
        success: false,
        message: 'Only main-admin users are allowed to send alerts'
      });
    }

    const { type, severity, message, targets, scheduleAt } = req.body;

    if (!type || !severity || !message || !targets) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: type, severity, message, targets'
      });
    }

// ------------------- Validate targets -------------------
let normalizedTargets = [];
if (Array.isArray(targets)) {
  normalizedTargets = targets;
} else if (typeof targets === 'object' && targets !== null) {
  normalizedTargets = [targets];
} else {
  return res.status(400).json({
    success: false,
    message: 'Targets must be an object or a non-empty array'
  });
}


    // ------------------- Helper: Send alert function -------------------
    const sendAlertNow = async () => {
      const results = [];

      for (const target of normalizedTargets) {
        let targetJson;
        if (typeof target === 'object') targetJson = target;
        else if (typeof target === 'string') targetJson = { region: target };
        else targetJson = {};

        // ✅ Get coordinates
        const { lat, lng } = await getLatLng(targetJson.region || 'Ethiopia');

         // Create alert record
        let alert;
        try {
          alert = await Alert.create({
            type,
            severity,
            message,
            target: targetJson,
            sent_by: sender.id,
            lat,
            lng
          });
        } catch (err) {
          console.error('Alert creation failed:', err.message);
          results.push({ alert: null, error: 'Failed to create alert' });
          continue; // skip sending if creation fails
        }



        // Select recipients
        let usersQuery = [];
        try {
          if (target === 'all') {
            usersQuery = await User.findAll({ where: { role: 'citizen', verified: true } });
          } else if (typeof target === 'object') {
            const conditions = {};
            for (const key of ['region', 'city', 'woreda', 'kebele']) {
              if (target[key]) conditions[`location.${key}`] = target[key];
            }
            usersQuery = await User.findAll({ where: { ...conditions, role: 'citizen', verified: true } });
          } else {
            usersQuery = await User.findAll({ where: { role: 'citizen', verified: true } });
          }
        } catch (err) {
          console.error('User query failed:', err.message);
          results.push({ alert, error: 'Failed to fetch recipients' });
          continue;
        }

        // ✅ Broadcast messages
        const smsResults = [];
        for (const user of usersQuery) {
          if (user.phone_number) {
            try {
              await broadcast(user.phone_number, `[${type.toUpperCase()} ALERT] ${message}`);
              smsResults.push({ phone: user.phone_number, success: true });
            } catch (err) {
              smsResults.push({ phone: user.phone_number, success: false, error: err.message });
            }
          }
        }

        // ✅ Log results
        const successCount = smsResults.filter(r => r.success).length;
        const failedCount = smsResults.filter(r => !r.success).length;

        await Log.create({
          action: 'SEND_ALERT',
          performed_by: sender.id,
          meta: {
            alert: type,
            severity,
            target: targetJson,
            success: successCount,
            failed: failedCount
          }
        });

        results.push({ alert, successCount, failedCount });
      }

      return results;
    };

    // ------------------- Schedule logic -------------------
    if (scheduleAt) {
      const date = new Date(scheduleAt);
      if (date < new Date()) {
        return res.status(400).json({ success: false, message: 'Schedule date must be in the future' });
      }

      const cronTime = `${date.getMinutes()} ${date.getHours()} ${date.getDate()} ${date.getMonth() + 1} *`;
      cron.schedule(cronTime, async () => {
        console.log(`⏰ Scheduled alert triggered at ${new Date().toISOString()}`);
        await sendAlertNow();
      });

      return res.json({
        success: true,
        message: `Alert scheduled successfully for ${date.toISOString()}`
      });
    } else {
      // 🚀 Send immediately
      const results = await sendAlertNow();
      const totalSuccess = results.reduce((acc, r) => acc + r.successCount, 0);
      const totalFailed = results.reduce((acc, r) => acc + r.failedCount, 0);

      return res.json({
        success: true,
        message: `Manual alert sent successfully (${totalSuccess} delivered, ${totalFailed} failed)`,
        results
      });
    }
  } catch (err) {
    console.error('SendManualAlert error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to send manual alert',
      error: err.message
    });
  }
};

//     let targetJson;
//     if (typeof target === 'object') targetJson = target;
//     else if (typeof target === 'string') targetJson = { region: target };
//     else targetJson = {};

//     // ✅ Calculate lat/lng using helper
//     const { lat, lng } = await getLatLng(targetJson.region || 'Ethiopia');

//    // ✅ Create alert using Sequelize
//     const alert = await Alert.create({
//       type,
//       severity,
//       message,
//       target: targetJson,
//       sent_by: sender.id,
//       lat,
//       lng
//     });


//         // ------------------ Select recipients ------------------
//     let usersQuery;

//     if (target === 'all') {
//       usersQuery = await User.findAll({ where: { role: 'citizen', verified: true } });
//     } else if (typeof target === 'object') {
//       const conditions = {};
//       for (const key of ['region', 'city', 'woreda', 'kebele']) {
//         if (target[key]) conditions[`location.${key}`] = target[key];
//       }
//       usersQuery = await User.findAll({ where: { ...conditions, role: 'citizen', verified: true } });
//     } else {
//       usersQuery = await User.findAll({ where: { role: 'citizen', verified: true } });
//     }
//     // Broadcast via SMS
//     const smsResults = [];
//     for (const user of usersQuery) {
//       if (user.phone_number) {
//         try {
//           const result = await broadcast(user.phone_number, `[${type.toUpperCase()} ALERT] ${message}`);
//           smsResults.push({ phone: user.phone_number, success: result.success });
//         } catch (err) {
//           smsResults.push({ phone: user.phone_number, success: false, error: err.message });
//         }
//       }
//     }

//     const successCount = smsResults.filter(r => r.success).length;
//     const failedCount = smsResults.filter(r => !r.success).length;

//     // ------------------ Log action ------------------
//     await Log.create({
//   action: 'SEND_ALERT',
//   performed_by: sender.id,
//   meta: {
//     alert: type,
//     severity,
//     target: targetJson,
//     success: successCount,
//     failed: failedCount
//   }
// });


//     res.json({
//       success: true,
//       message: `Manual alert sent successfully (${successCount} delivered, ${failedCount} failed)`,
//       alert,
//       recipients_attempted: usersQuery.length,
//       delivered: successCount,
//       failed: failedCount
//     });

//   } catch (err) {
//     console.error('SendManualAlert error:', err);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to send manual alert',
//       error: err.message
//     });
//   }
// };

// ------------------- GET ALERTS -------------------
exports.getAlerts = async (req, res) => {
  try {
    const user = req.user;
    let alertsQuery;

    if (user.role === 'super_admin' || user.role === 'main_admin') {
      // Admins get all alerts
      alertsQuery = await Alert.findAll({
        order: [['created_at', 'DESC']],
      });
    } else {
      // Regular users get alerts filtered by their location
      const whereClause = { [Op.or]: [{ target: null }] };

      if (user.location && typeof user.location === 'object') {
        const locationConditions = [];
        for (const key of ['region', 'city', 'woreda', 'kebele']) {
          if (user.location[key]) {
            // JSONB field query
            locationConditions.push(
              Sequelize.where(Sequelize.json(`target.${key}`), user.location[key])
            );
          }
        }
        if (locationConditions.length > 0) {
          whereClause[Op.or] = [
            { target: null },
            ...locationConditions
          ];
        }
      }

      alertsQuery = await Alert.findAll({
        where: whereClause,
        order: [['created_at', 'DESC']],
      });
    }

    res.json({ success: true, alerts: alertsQuery });
  } catch (err) {
    console.error('GetAlerts error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch alerts',
      error: err.message,
    });
  }
};
