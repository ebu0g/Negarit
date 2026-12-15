// src/services/smsService.js
const twilio = require('twilio');
const { notifications } = require('../config/env');

const client = twilio(notifications.twilioAccountSid, notifications.twilioAuthToken);

/**
 * Send an OTP via Twilio SMS.
 */
async function sendOtp(to, otp) {
  const message = typeof otp === 'string' && otp.length > 6
    ? otp   // allow passing a full message string too
    : `[Negarit] Your verification code is ${otp}. It expires in 10 minutes.`;

  const response = await client.messages.create({
    body: message,
    from: notifications.twilioPhoneNumber,
    to,
  });
  console.log('[SMS] Sent. SID:', response.sid);
  return response;
}

/**
 * Generic SMS send (alias used by some older imports).
 */
async function sendSms(to, message) {
  const response = await client.messages.create({
    body: message,
    from: notifications.twilioPhoneNumber,
    to,
  });
  console.log('[SMS] Sent. SID:', response.sid);
  return response;
}

module.exports = { sendOtp, sendSms };
