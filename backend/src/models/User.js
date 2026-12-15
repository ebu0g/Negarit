// src/models/User.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const bcrypt = require('bcrypt');

const User = sequelize.define('User', {
  full_name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phone_number: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    validate: { isEmail: true },
  },
  password: {
    // Stores bcrypt hash for smartphone users; hashed PIN for feature-phone users
    type: DataTypes.STRING,
    allowNull: false,
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  gender: {
    type: DataTypes.ENUM('Male', 'Female'),
    allowNull: true,
  },
  language: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'English',
  },
  location: {
    // { region, city, woreda, kebele }
    type: DataTypes.JSONB,
    allowNull: true,
  },
  emergency_contact: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  role: {
    type: DataTypes.ENUM('citizen', 'technical_admin', 'main_admin', 'super_admin'),
    defaultValue: 'citizen',
  },
  status: {
    type: DataTypes.ENUM('active', 'suspended', 'deactivated'),
    allowNull: false,
    defaultValue: 'active',
  },
  last_active: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  // Feature-phone users only: unique 4-digit Disaster Alert ID
  disaster_alert_id: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
  },
  // OTP / verification code (signup or feature-phone registration)
  verification_code: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  // Password-reset fields
  reset_password_code: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  reset_password_expires: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  notification_settings: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: {
      notifications_enabled: true,
      sms_alerts: true,
      email_alerts: false,
      voice_alerts: false,
    },
  },
  // Invitation token for Main Admin / Technical Admin invitations
  invite_token: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  invite_expires: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

// ── Hash password/PIN before create
User.beforeCreate(async (user) => {
  if (user.password) {
    user.password = await bcrypt.hash(user.password, 10);
  }
});

// ── Hash password/PIN before update (only if changed)
User.beforeUpdate(async (user) => {
  if (user.changed('password')) {
    user.password = await bcrypt.hash(user.password, 10);
  }
});

module.exports = User;
