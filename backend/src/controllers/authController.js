const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = process.env;
const { sendOtp } = require('../services/smsService');
const { sendEmailOtp } = require('../services/emailService');
const { Op } = require('sequelize');

// Helper: format Ethiopian phone
function formatPhoneNumber(phone) {
  let formatted = phone.trim();
  if (formatted.startsWith('0')) formatted = '+251' + formatted.slice(1);
  else if (!formatted.startsWith('+251')) throw new Error('Invalid phone number format');
  return formatted;
}

// ---------------- REGISTER ----------------
exports.register = async (req, res) => {
  try {
    const { full_name, phone_number, email, password, pin, age, gender, language, location, emergency_contact } = req.body;

    if (!full_name || !phone_number || (!password && !pin) || !language || !location) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const formattedPhone = formatPhoneNumber(phone_number);

    // Check if user exists
    const existingUser = await User.findOne({
      where: { 
        [Op.or]: [
          { phone_number: formattedPhone },
          { email: email || null }
        ]
      }
    });
if (existingUser) {
  if (existingUser.verified) {
    return res.status(400).json({ success: false, message: 'User already exists' });
  } else {
    // User exists but not verified → resend OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    existingUser.verification_code = otp;
    await existingUser.save();

    let sentBy = 'none';
    if (email) {
      try { await sendEmailOtp(email, otp); sentBy = 'email'; } catch {}
    }
    if (sentBy === 'none') {
      try { await sendOtp(formattedPhone, otp); sentBy = 'sms'; } catch {}
    }

    return res.status(200).json({ 
      success: true, 
      message: `Account exists but not verified. OTP resent via ${sentBy}`, 
      phone_number: formattedPhone 
    });
  }
}

    // Create user
    const newUser = await User.create({
      full_name,
      phone_number: formattedPhone,
      email: email || null,
      password: password || pin,
      age,
      gender,
      language,
      location,
      emergency_contact,
      role: 'citizen',
      verified: false
    });

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    newUser.verification_code = otp;
    await newUser.save();

    // Send OTP
    let sentBy = 'none';
    if (email) {
      try { await sendEmailOtp(email, otp); sentBy = 'email'; } catch {}
    }
    if (sentBy === 'none') {
      try { await sendOtp(formattedPhone, otp); sentBy = 'sms'; } catch {}
    }

    if (sentBy === 'none') return res.status(500).json({ success: false, message: 'Failed to send OTP' });

    res.json({ success: true, message: `User registered. OTP sent via ${sentBy}`, phone_number: formattedPhone });

  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Registration failed', error: err.message });
  }
};

// ---------------- VERIFY ----------------
exports.verify = async (req, res) => {
  try {
    const { phone_number, code } = req.body;
    if (!phone_number || !code) return res.status(400).json({ success: false, message: 'phone_number and code required' });

    const formattedPhone = formatPhoneNumber(phone_number);
    const user = await User.findOne({ where: { phone_number: formattedPhone } });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.verified) return res.status(400).json({ success: false, message: 'User already verified' });
    if (user.verification_code !== code.toString()) return res.status(400).json({ success: false, message: 'Invalid verification code' });

    user.verified = true;
    user.verification_code = null;
    await user.save();

    res.json({ success: true, message: 'User verified successfully' });
  } catch (err) {
    console.error('Verify error:', err);
    res.status(500).json({ success: false, message: 'Verification failed', error: err.message });
  }
};

// ---------------- RESEND OTP ----------------
exports.resendOtp = async (req, res) => {
  try {
    const { phone_number, email } = req.body;

    if (!phone_number && !email) {
      return res.status(400).json({ success: false, message: 'phone_number or email required' });
    }

    let user;
    if (email) {
      user = await User.findOne({ where: { email } });
    }
    if (!user && phone_number) {
      const formattedPhone = formatPhoneNumber(phone_number);
      user = await User.findOne({ where: { phone_number: formattedPhone } });
    }

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.verified) return res.status(400).json({ success: false, message: 'User is already verified' });

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.verification_code = otp;
    await user.save();

    // Send OTP via email if available
    let sentBy = 'none';
    if (user.email) {
      try {
        await sendEmailOtp(user.email, otp);
        sentBy = 'email';
      } catch (err) {
        console.error('Email OTP sending failed:', err.message);
      }
    }

    // Fallback only if no email exists
    if (sentBy === 'none' && phone_number) {
      console.log('⚠️ SMS OTP skipped due to Twilio trial restriction');
    }

    // Always log OTP for testing
    console.log('✅ OTP (for testing):', otp);

    if (sentBy === 'none') {
      return res.json({ success: true, message: 'OTP sent for testing (email missing)', otp });
    }

    res.json({ success: true, message: `OTP sent via ${sentBy}` });

  } catch (err) {
    console.error('Resend OTP error:', err);
    res.status(500).json({ success: false, message: 'Failed to resend OTP', error: err.message });
  }
};

// ---------------- LOGIN ----------------
exports.login = async (req, res) => {
  try {
    const { phone_number, password, pin } = req.body;
    if (!phone_number || (!password && !pin)) return res.status(400).json({ success: false, message: 'phone_number and password/pin required' });

    const formattedPhone = formatPhoneNumber(phone_number);
    const user = await User.findOne({ where: { phone_number: formattedPhone } });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (!user.verified) return res.status(403).json({ success: false, message: 'User not verified' });

    const isMatch = await bcrypt.compare(password || pin, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    // ✅ Update last_active
    user.last_active = new Date();
    await user.save();
    
    res.json({ success: true, message: 'Login successful', token, user });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed', error: err.message });
  }
};

// ------------------- LOGOUT -------------------
exports.logout = async (req, res) => {
  try {
    // For JWT, logout is client-side: just remove token
    // Optionally, you can implement a blacklist table to invalidate tokens

    res.json({ 
      success: true, 
      message: 'User logged out successfully. Please delete the token on client side.' 
    });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ success: false, message: 'Logout failed', error: err.message });
  }
};

// ---------------- FORGOT PASSWORD ----------------
exports.forgotPassword = async (req, res) => {
  try {
    const { phone_number, email } = req.body;

    if (!phone_number && !email) {
      return res.status(400).json({ success: false, message: 'phone_number or email required' });
    }

    let user;
    if (phone_number) {
      const formattedPhone = formatPhoneNumber(phone_number);
      user = await User.findOne({ where: { phone_number: formattedPhone } });
    } else if (email) {
      user = await User.findOne({ where: { email } });
    }

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Generate OTP for password reset
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.reset_password_code = otp;
    user.reset_password_expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes expiry
    await user.save();

    
    console.log('🔐 Saved reset_password_code:', user.reset_password_code);
    
    // Send OTP
    let sentBy = 'none';
    if (email) {
      try { await sendEmailOtp(email, otp); sentBy = 'email'; } catch {}
    }
    if (sentBy === 'none' && phone_number) {
      try { await sendOtp(user.phone_number, otp); sentBy = 'sms'; } catch {}
    }

    if (sentBy === 'none') return res.status(500).json({ success: false, message: 'Failed to send OTP' });

    res.json({ success: true, message: `Password reset OTP sent via ${sentBy}` });

  } catch (err) {
    console.error('Forgot Password error:', err);
    res.status(500).json({ success: false, message: 'Failed to process request', error: err.message });
  }
};

// ---------------- RESET PASSWORD ----------------
exports.resetPassword = async (req, res) => {
  try {
    const { phone_number, email, otp, new_password } = req.body;

    if ((!phone_number && !email) || !otp || !new_password) {
      return res.status(400).json({ success: false, message: 'phone/email, otp, and new_password required' });
    }

    let user;
    if (phone_number) {
      const formattedPhone = formatPhoneNumber(phone_number);
      user = await User.findOne({ where: { phone_number: formattedPhone } });
    } else if (email) {
      user = await User.findOne({ where: { email } });
    }

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (!user.reset_password_code || user.reset_password_code !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }
    if (user.reset_password_expires < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP expired' });
    }

    // ✅ Do NOT hash manually — Sequelize hook will handle it
    user.password = new_password;
    user.reset_password_code = null;
    user.reset_password_expires = null;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully' });

  } catch (err) {
    console.error('Reset Password error:', err);
    res.status(500).json({ success: false, message: 'Failed to reset password', error: err.message });
  }
};
