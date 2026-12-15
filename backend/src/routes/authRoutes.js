// src/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');

// Smartphone users
router.post('/register',              auth.register);
router.post('/verify',                auth.verify);
router.post('/resend-otp',            auth.resendOtp);
router.post('/login',                 auth.login);
router.post('/logout',                auth.logout);
router.post('/forgot-password',       auth.forgotPassword);
router.post('/reset-password',        auth.resetPassword);

// Feature-phone / USSD users
router.post('/register-feature-phone', auth.registerFeaturePhone);
router.post('/login-feature-phone',    auth.loginFeaturePhone);

module.exports = router;
