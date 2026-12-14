// src/services/notificationService.js
const twilio = require('twilio');
const pool = require('../config/db');
const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } = process.env;

// Initialize Twilio client
const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

/**
 * Format Ethiopian phone numbers to +251XXXXXXXXX
 * @param {string} phone
 */
const formatPhoneNumber = (phone) => {
  let formatted = phone.trim();
  if (formatted.startsWith('0')) formatted = '+251' + formatted.slice(1);
  if (!formatted.startsWith('+251')) formatted = '+251' + formatted; // fallback
  return formatted;
};

/**
 * Send a single SMS via Twilio and return delivery info
 * @param {string} phone
 * @param {string} message
 * @returns {object} { success: boolean, sid?: string, error?: string }
 */
exports.sendSMS = async (phone, message) => {
  try {
    const formattedPhone = formatPhoneNumber(phone);

    const sms = await client.messages.create({
      body: message,
      from: TWILIO_PHONE_NUMBER,
      to: formattedPhone
    });

    return { success: true, sid: sms.sid, to: formattedPhone };
  } catch (err) {
    return { success: false, error: err.message, to: phone };
  }
};

/**
 * Broadcast alert to multiple users
 * @param {Object|string} target - { region, city, woreda, kebele } or 'all'
 * @param {string} message - Alert message
 * @returns {Object[]} results - Array of { phone, success, sid/error }
 */
exports.broadcast = async (target, message) => {
  let users;

  if (!target || target === 'all') {
    users = await pool.query(
      "SELECT * FROM users WHERE role='citizen' AND verified=true"
    );
  } else {
    const conditions = [];
    const values = [];
    let idx = 1;

    for (const key of ['region', 'city', 'woreda', 'kebele']) {
      if (target[key]) {
        conditions.push(`location->>'${key}' = $${idx}`);
        values.push(target[key]);
        idx++;
      }
    }

    const sql = conditions.length > 0
      ? `SELECT * FROM users WHERE role='citizen' AND verified=true AND ${conditions.join(' AND ')}`
      : `SELECT * FROM users WHERE role='citizen' AND verified=true`;

    users = await pool.query(sql, values);
  }

  // Send SMS to each user and track results
  const results = [];
  for (let user of users.rows) {
    if (user.phone_number) {
      const result = await exports.sendSMS(user.phone_number, message);
      results.push(result);
    }
  }

  console.log(`Broadcast complete. Attempted: ${users.rows.length}, Successful: ${results.filter(r => r.success).length}`);
  return results; // Return to controller
};
