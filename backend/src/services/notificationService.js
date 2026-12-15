// src/services/notificationService.js
const twilio = require('twilio');
const nodemailer = require('nodemailer');
const sequelize = require('../config/db');
const { QueryTypes } = require('sequelize');
const { notifications } = require('../config/env');

// ── Twilio client
const twilioClient = twilio(
  notifications.twilioAccountSid,
  notifications.twilioAuthToken
);

// ── Nodemailer transporter (Gmail)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Format Ethiopian phone numbers to +251XXXXXXXXX
 */
const formatPhone = (phone) => {
  let p = String(phone).trim();
  if (p.startsWith('0')) return '+251' + p.slice(1);
  if (!p.startsWith('+')) return '+251' + p;
  return p;
};

/**
 * Send a single SMS via Twilio.
 * Returns { success, sid?, error? }
 */
exports.sendSMS = async (phone, message) => {
  try {
    const to = formatPhone(phone);
    const sms = await twilioClient.messages.create({
      body: message,
      from: notifications.twilioPhoneNumber,
      to,
    });
    return { success: true, sid: sms.sid, to };
  } catch (err) {
    console.error('sendSMS error:', err.message);
    return { success: false, error: err.message, to: phone };
  }
};

/**
 * Send a single email.
 * Returns { success, error? }
 */
exports.sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `"Negarit App" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (err) {
    console.error('sendEmail error:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Broadcast an alert message to citizens.
 *
 * @param {Object|'all'} target  - { region?, city?, woreda?, kebele? } or 'all'
 * @param {string}       message - The message to send
 * @returns {Array}      results  - [{ phone, success, sid? / error? }]
 */
exports.broadcast = async (target, message) => {
  let conditions = [];
  let replacements = {};

  if (target && target !== 'all' && typeof target === 'object') {
    const keys = ['region', 'city', 'woreda', 'kebele'];
    keys.forEach((key) => {
      if (target[key]) {
        conditions.push(`location->>'${key}' = :${key}`);
        replacements[key] = target[key];
      }
    });
  }

  const whereClause = conditions.length
    ? `AND (${conditions.join(' AND ')})`
    : '';

  const users = await sequelize.query(
    `SELECT id, phone_number, email FROM users
     WHERE role = 'citizen' AND verified = true AND status = 'active'
     ${whereClause}`,
    { replacements, type: QueryTypes.SELECT }
  );

  const results = [];
  for (const user of users) {
    if (user.phone_number) {
      const r = await exports.sendSMS(user.phone_number, message);
      results.push({ ...r, userId: user.id });
    }
  }

  console.log(
    `Broadcast complete — attempted: ${users.length}, success: ${results.filter(r => r.success).length}`
  );
  return results;
};
