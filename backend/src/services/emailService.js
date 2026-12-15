// src/services/emailService.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send an OTP verification email.
 */
exports.sendEmailOtp = async (to, otp) => {
  await transporter.sendMail({
    from: `"Negarit App" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Your Negarit Verification Code',
    html: `
      <div style="font-family:Arial,sans-serif;color:#333;max-width:480px;margin:auto">
        <h2 style="color:#e63946">Negarit Verification Code</h2>
        <p>Hello,</p>
        <p>Your one-time password (OTP) is:</p>
        <h1 style="color:#2c7be5;letter-spacing:4px;font-size:36px">${otp}</h1>
        <p>This code expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
        <br/>
        <p>Stay safe,<br/>The Negarit Team</p>
      </div>
    `,
  });
};

/**
 * Send a generic email (alerts, notifications).
 */
exports.sendEmail = async (to, subject, html) => {
  await transporter.sendMail({
    from: `"Negarit App" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
};
