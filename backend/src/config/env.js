// src/config/env.js
require('dotenv').config();

module.exports = {
  db: {
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    name: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
  },
  server: {
    env: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'ebu098m@k65m0nu3',
  },
  notifications: {
    twilioAccountSid: process.env.TWILIO_ACCOUNT_SID,
    twilioAuthToken: process.env.TWILIO_AUTH_TOKEN,
    twilioPhoneNumber: process.env.TWILIO_PHONE_NUMBER,
  },
  translation: {
    apiKey: process.env.TRANSLATE_API_KEY,
  },
  externalApis: {
    weather: process.env.WEATHER_API_BASE,
    earthquake: process.env.EARTHQUAKE_API_BASE,
  }
};
