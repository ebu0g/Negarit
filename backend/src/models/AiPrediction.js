// src/models/AiPrediction.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const AiPrediction = sequelize.define('AiPrediction', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  type: {
    // e.g. 'Flood', 'Earthquake', 'Fire'
    type: DataTypes.STRING,
    allowNull: false,
  },
  region: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  city: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  probability: {
    // 0–100
    type: DataTypes.FLOAT,
    allowNull: true,
  },
  risk_label: {
    // 'Red' | 'Yellow' | 'Green'
    type: DataTypes.ENUM('Red', 'Yellow', 'Green'),
    allowNull: true,
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  raw_data: {
    // Store the raw API payload for auditing
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: {},
  },
  alert_sent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  tableName: 'ai_predictions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = AiPrediction;
