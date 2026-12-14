const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./User'); // Import User model

const LearningContent = sequelize.define('LearningContent', {
  title: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: true },
  type: { type: DataTypes.STRING, allowNull: false },
  media_url: { type: DataTypes.TEXT, allowNull: true },
  language: { type: DataTypes.STRING(10), allowNull: true },
  created_by: { type: DataTypes.INTEGER, allowNull: false }
}, {
  tableName: 'guides',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

// ✅ Define association
LearningContent.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

module.exports = LearningContent;
