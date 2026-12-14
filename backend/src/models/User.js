const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); // your Sequelize instance
const bcrypt = require('bcrypt');

const User = sequelize.define('User', {
  full_name: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },

  phone_number: { 
    type: DataTypes.STRING, 
    allowNull: false, 
    unique: true 
  },

  email: { 
    type: DataTypes.STRING, 
    allowNull: true, 
    unique: true, 
    validate: { isEmail: true } 
  },

  password: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },

  age: { 
    type: DataTypes.INTEGER, 
    allowNull: true 
  },

  gender: { 
    type: DataTypes.ENUM('Male', 'Female'), 
    allowNull: true 
  },
  
  language: { 
    type: DataTypes.STRING, 
    allowNull: false, 
    defaultValue: 'English' 
  },

  location: { 
    // example: { region: "Oromia", city: "Adama", woreda: "01", kebele: "04" }
    type: DataTypes.JSONB, 
    allowNull: true 
  },

  emergency_contact: { 
    type: DataTypes.STRING, 
    allowNull: true 
  },

  role: { 
    type: DataTypes.ENUM('citizen', 'technical_admin', 'main_admin', 'super_admin'), 
    defaultValue: 'citizen' 
  },

  status: {
  type: DataTypes.ENUM('active', 'suspended', 'deactivated'),
  allowNull: false,
  defaultValue: 'active'
},

last_active: {
  type: DataTypes.DATE,
  allowNull: true,
},

  verified: { 
    type: DataTypes.BOOLEAN, 
    defaultValue: false 
  },

  disaster_alert_id: { 
    type: DataTypes.STRING, 
    allowNull: true 
  },

  verification_code: { 
    type: DataTypes.STRING, 
    allowNull: true 
  },
  
  reset_password_code: { 
    type: DataTypes.STRING, 
    allowNull: true },

  reset_password_expires: { 
    type: DataTypes.DATE, 
    allowNull: true },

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

}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
},{

platform_name: {
  type: DataTypes.STRING,
  allowNull: false,
  defaultValue: 'Negarit Disaster Management Platform',
},

emergency_contact_number: {
  type: DataTypes.STRING,
  allowNull: true,
  defaultValue: '+251000000000',
},

system_notifications: {
  type: DataTypes.JSONB,
  allowNull: true,
  defaultValue: {
    daily_summary: true,
    high_priority_alerts: true,
    weekly_analytics: true,
  },
},

auto_alert_thresholds: {
  type: DataTypes.JSONB,
  allowNull: true,
  defaultValue: {
    high_risk: 85,
    medium_risk: 60,
  },
}});
// ✅ Hash password before saving
User.beforeCreate(async (user) => {
  if (user.password) {
    user.password = await bcrypt.hash(user.password, 10);
  }
});

User.beforeUpdate(async (user) => {
  if (user.changed('password')) {
    user.password = await bcrypt.hash(user.password, 10);
  }
});

module.exports = User;
