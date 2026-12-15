// src/controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const User = require('../models/User');
const Log = require('../models/Log');
const { sendOtp } = require('../services/smsService');
const { sendEmailOtp } = require('../services/emailService');

const JWT_SECRET = process.env.JWT_SECRET;

// ── Helper: format Ethiopian phone number
function formatPhone(phone) {
  let p = String(phone).trim();
  if (p.startsWith('0')) return '+251' + p.slice(1);
  if (!p.startsWith('+251')) throw new Error('Invalid phone number format. Use 09XXXXXXXX or +251XXXXXXXXX');
  return p;
}

// ── Helper: generate a random numeric string
function randomDigits(length) {
  let s = '';
  for (let i = 0; i < length; i++) s += Math.floor(Math.random() * 10);
  return s;
}

// ── Helper: generate unique 4-digit Disaster Alert ID
async function generateDisasterAlertId() {
  let id;
  let exists = true;
  while (exists) {
    id = randomDigits(4);
    const found = await User.findOne({ where: { disaster_alert_id: id } });
    exists = !!found;
  }
  return id;
}

// ─────────────────────────────────────────────────────────────────
// SMARTPHONE SIGNUP
// POST /api/auth/register
// ─────────────────────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const {
      full_name, phone_number, email, password,
      age, gender, language, location, emergency_contact,
    } = req.body;

    if (!full_name || !phone_number || !password || !language || !location) {
      return res.status(400).json({ success: false, message: 'Missing required fields: full_name, phone_number, password, language, location' });
    }

    const formattedPhone = formatPhone(phone_number);

    // Check duplicate
    const existing = await User.findOne({
      where: {
        [Op.or]: [
          { phone_number: formattedPhone },
          ...(email ? [{ email }] : []),
        ],
      },
    });

    if (existing) {
      if (existing.verified) {
        return res.status(400).json({ success: false, message: 'User already exists with this phone or email' });
      }
      // Resend OTP for unverified account
      const otp = randomDigits(6);
      existing.verification_code = otp;
      await existing.save();

      let sentBy = 'none';
      if (email || existing.email) {
        try { await sendEmailOtp(email || existing.email, otp); sentBy = 'email'; } catch {}
      }
      if (sentBy === 'none') {
        try { await sendOtp(formattedPhone, otp); sentBy = 'sms'; } catch {}
      }
      console.log(`[Auth] Resent OTP for unverified account: ${otp}`);
      return res.status(200).json({
        success: true,
        message: `Account exists but not verified. OTP resent via ${sentBy}.`,
        phone_number: formattedPhone,
      });
    }

    // Create user
    const user = await User.create({
      full_name,
      phone_number: formattedPhone,
      email: email || null,
      password,              // hook hashes it
      age: age || null,
      gender: gender || null,
      language,
      location,
      emergency_contact: emergency_contact || null,
      role: 'citizen',
      verified: false,
    });

    // Send OTP
    const otp = randomDigits(6);
    user.verification_code = otp;
    await user.save();

    let sentBy = 'none';
    if (email) {
      try { await sendEmailOtp(email, otp); sentBy = 'email'; } catch {}
    }
    if (sentBy === 'none') {
      try { await sendOtp(formattedPhone, otp); sentBy = 'sms'; } catch {}
    }
    console.log(`[Auth] Register OTP: ${otp}`);

    if (sentBy === 'none') {
      return res.status(500).json({ success: false, message: 'User created but failed to send OTP. Contact support.' });
    }

    return res.status(201).json({
      success: true,
      message: `Registered successfully. OTP sent via ${sentBy}`,
      phone_number: formattedPhone,
    });
  } catch (err) {
    console.error('[Auth] register error:', err);
    return res.status(500).json({ success: false, message: 'Registration failed', error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────
// FEATURE-PHONE / USSD SIGNUP
// POST /api/auth/register-feature-phone
// ─────────────────────────────────────────────────────────────────
exports.registerFeaturePhone = async (req, res) => {
  try {
    const {
      full_name, phone_number, age, gender,
      language, location, pin, emergency_contact,
    } = req.body;

    if (!full_name || !phone_number || !pin || !language || !location) {
      return res.status(400).json({ success: false, message: 'Missing required fields: full_name, phone_number, pin, language, location' });
    }
    if (String(pin).length !== 4 || isNaN(Number(pin))) {
      return res.status(400).json({ success: false, message: 'PIN must be exactly 4 digits' });
    }

    const formattedPhone = formatPhone(phone_number);

    const existing = await User.findOne({ where: { phone_number: formattedPhone } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Phone number already registered' });
    }

    // Generate unique 4-digit Disaster Alert ID
    const disaster_alert_id = await generateDisasterAlertId();

    const user = await User.create({
      full_name,
      phone_number: formattedPhone,
      email: null,
      password: String(pin),   // hook hashes it
      age: age || null,
      gender: gender || null,
      language,
      location,
      emergency_contact: emergency_contact || null,
      role: 'citizen',
      verified: true,          // feature-phone users auto-verified via Telecom ID
      disaster_alert_id,
    });

    // Notify user via SMS
    try {
      await sendOtp(formattedPhone,
        `[Negarit] Welcome! Your Disaster Alert ID is: ${disaster_alert_id}. Use it to login with your 4-digit PIN.`
      );
    } catch {}

    console.log(`[Auth] Feature-phone user registered. Disaster Alert ID: ${disaster_alert_id}`);

    return res.status(201).json({
      success: true,
      message: 'Feature-phone registration successful',
      disaster_alert_id,
      phone_number: formattedPhone,
    });
  } catch (err) {
    console.error('[Auth] registerFeaturePhone error:', err);
    return res.status(500).json({ success: false, message: 'Registration failed', error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────
// VERIFY OTP (smartphone signup)
// POST /api/auth/verify
// ─────────────────────────────────────────────────────────────────
exports.verify = async (req, res) => {
  try {
    const { phone_number, code } = req.body;
    if (!phone_number || !code) {
      return res.status(400).json({ success: false, message: 'phone_number and code are required' });
    }

    const formattedPhone = formatPhone(phone_number);
    const user = await User.findOne({ where: { phone_number: formattedPhone } });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.verified) return res.status(400).json({ success: false, message: 'User already verified' });
    if (user.verification_code !== String(code)) {
      return res.status(400).json({ success: false, message: 'Invalid verification code' });
    }

    user.verified = true;
    user.verification_code = null;
    await user.save();

    return res.json({ success: true, message: 'Account verified successfully. You can now log in.' });
  } catch (err) {
    console.error('[Auth] verify error:', err);
    return res.status(500).json({ success: false, message: 'Verification failed', error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────
// RESEND OTP
// POST /api/auth/resend-otp
// ─────────────────────────────────────────────────────────────────
exports.resendOtp = async (req, res) => {
  try {
    const { phone_number, email } = req.body;
    if (!phone_number && !email) {
      return res.status(400).json({ success: false, message: 'phone_number or email required' });
    }

    let user;
    if (email) user = await User.findOne({ where: { email } });
    if (!user && phone_number) {
      const fp = formatPhone(phone_number);
      user = await User.findOne({ where: { phone_number: fp } });
    }

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.verified) return res.status(400).json({ success: false, message: 'User is already verified' });

    const otp = randomDigits(6);
    user.verification_code = otp;
    await user.save();

    let sentBy = 'none';
    if (user.email) {
      try { await sendEmailOtp(user.email, otp); sentBy = 'email'; } catch {}
    }
    if (sentBy === 'none' && user.phone_number) {
      try { await sendOtp(user.phone_number, otp); sentBy = 'sms'; } catch {}
    }

    console.log(`[Auth] Resend OTP: ${otp}`);

    if (sentBy === 'none') {
      return res.json({ success: true, message: 'OTP generated (delivery failed — check server logs)', otp });
    }

    return res.json({ success: true, message: `OTP resent via ${sentBy}` });
  } catch (err) {
    console.error('[Auth] resendOtp error:', err);
    return res.status(500).json({ success: false, message: 'Failed to resend OTP', error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────
// SMARTPHONE LOGIN (phone/email + password)
// POST /api/auth/login
// ─────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { phone_number, email, password } = req.body;

    if ((!phone_number && !email) || !password) {
      return res.status(400).json({ success: false, message: 'phone_number (or email) and password are required' });
    }

    let user;
    if (phone_number) {
      const fp = formatPhone(phone_number);
      user = await User.findOne({ where: { phone_number: fp } });
    } else {
      user = await User.findOne({ where: { email } });
    }

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (!user.verified) return res.status(403).json({ success: false, message: 'Account not verified. Check your OTP.' });
    if (user.status === 'suspended') return res.status(403).json({ success: false, message: 'Account suspended. Contact admin.' });
    if (user.status === 'deactivated') return res.status(403).json({ success: false, message: 'Account deactivated.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    user.last_active = new Date();
    await user.save();

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone_number: user.phone_number,
        role: user.role,
        location: user.location,
        language: user.language,
      },
    });
  } catch (err) {
    console.error('[Auth] login error:', err);
    return res.status(500).json({ success: false, message: 'Login failed', error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────
// FEATURE-PHONE LOGIN (Disaster Alert ID + 4-digit PIN)
// POST /api/auth/login-feature-phone
// ─────────────────────────────────────────────────────────────────
exports.loginFeaturePhone = async (req, res) => {
  try {
    const { disaster_alert_id, pin } = req.body;
    if (!disaster_alert_id || !pin) {
      return res.status(400).json({ success: false, message: 'disaster_alert_id and pin are required' });
    }

    const user = await User.findOne({ where: { disaster_alert_id: String(disaster_alert_id) } });
    if (!user) return res.status(404).json({ success: false, message: 'Invalid Disaster Alert ID' });
    if (!user.verified) return res.status(403).json({ success: false, message: 'Account not verified' });
    if (user.status === 'suspended') return res.status(403).json({ success: false, message: 'Account suspended. Contact admin.' });

    const isMatch = await bcrypt.compare(String(pin), user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid PIN' });

    user.last_active = new Date();
    await user.save();

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        phone_number: user.phone_number,
        role: user.role,
        disaster_alert_id: user.disaster_alert_id,
        language: user.language,
        location: user.location,
      },
    });
  } catch (err) {
    console.error('[Auth] loginFeaturePhone error:', err);
    return res.status(500).json({ success: false, message: 'Login failed', error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────
// LOGOUT
// POST /api/auth/logout
// ─────────────────────────────────────────────────────────────────
exports.logout = async (req, res) => {
  // JWT is stateless; logout means the client discards the token.
  return res.json({ success: true, message: 'Logged out. Please delete your token on the client.' });
};

// ─────────────────────────────────────────────────────────────────
// FORGOT PASSWORD
// POST /api/auth/forgot-password
// ─────────────────────────────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
  try {
    const { phone_number, email } = req.body;
    if (!phone_number && !email) {
      return res.status(400).json({ success: false, message: 'phone_number or email required' });
    }

    let user;
    if (phone_number) {
      const fp = formatPhone(phone_number);
      user = await User.findOne({ where: { phone_number: fp } });
    } else {
      user = await User.findOne({ where: { email } });
    }
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const otp = randomDigits(6);
    user.reset_password_code = otp;
    user.reset_password_expires = new Date(Date.now() + 15 * 60 * 1000); // 15 min
    await user.save();

    let sentBy = 'none';
    if (user.email) {
      try { await sendEmailOtp(user.email, otp); sentBy = 'email'; } catch {}
    }
    if (sentBy === 'none') {
      try { await sendOtp(user.phone_number, otp); sentBy = 'sms'; } catch {}
    }

    console.log(`[Auth] Password reset OTP: ${otp}`);

    if (sentBy === 'none') {
      return res.status(500).json({ success: false, message: 'Failed to send reset OTP' });
    }

    return res.json({ success: true, message: `Password reset OTP sent via ${sentBy}` });
  } catch (err) {
    console.error('[Auth] forgotPassword error:', err);
    return res.status(500).json({ success: false, message: 'Failed to process request', error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────
// RESET PASSWORD
// POST /api/auth/reset-password
// ─────────────────────────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
  try {
    const { phone_number, email, otp, new_password } = req.body;
    if ((!phone_number && !email) || !otp || !new_password) {
      return res.status(400).json({ success: false, message: 'phone/email, otp, and new_password required' });
    }

    let user;
    if (phone_number) {
      const fp = formatPhone(phone_number);
      user = await User.findOne({ where: { phone_number: fp } });
    } else {
      user = await User.findOne({ where: { email } });
    }

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (!user.reset_password_code || user.reset_password_code !== String(otp)) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }
    if (user.reset_password_expires < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Request a new one.' });
    }

    // Sequelize beforeUpdate hook hashes the new password
    user.password = new_password;
    user.reset_password_code = null;
    user.reset_password_expires = null;
    await user.save();

    return res.json({ success: true, message: 'Password reset successfully. You can now log in.' });
  } catch (err) {
    console.error('[Auth] resetPassword error:', err);
    return res.status(500).json({ success: false, message: 'Failed to reset password', error: err.message });
  }
};
