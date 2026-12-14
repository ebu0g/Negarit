// src/services/emailService.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail', // You can use any provider (Gmail, Outlook, etc.)
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.sendEmailOtp = async (to, otp) => {
  const mailOptions = {
    from: `"Negarit App" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Your OTP Verification Code',
    html: `
      <div style="font-family: Arial, sans-serif; color: #333;">
        <h2>Negarit Verification Code</h2>
        <p>Hello,</p>
        <p>Your one-time password (OTP) is:</p>
        <h1 style="color: #2c7be5; letter-spacing: 3px;">${otp}</h1>
        <p>This code will expire in 10 minutes. Please do not share it with anyone.</p>
        <br/>
        <p>Thank you,<br/>Negarit Support Team</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};
