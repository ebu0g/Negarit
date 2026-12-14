// src/services/smsService.js
const twilio = require('twilio');
const { notifications } = require('../config/env');

const client = twilio(notifications.twilioAccountSid, notifications.twilioAuthToken);

async function sendOtp(to, otp) {
  const message = `Your verification code is ${otp}. It expires in 10 minutes.`;
  try {
    const response = await client.messages.create({
      body: message,
      from: notifications.twilioPhoneNumber,
      to
    });
    console.log('OTP sent via Twilio. SID:', response.sid);
    return response;
  } catch (err) {
    console.error('Failed to send OTP via Twilio:', err.message);
    throw err;
  }
}

module.exports = { sendOtp };
