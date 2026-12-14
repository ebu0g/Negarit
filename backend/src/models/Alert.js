const { DataTypes, Op } = require('sequelize');
const sequelize = require('../config/db');

const Alert = sequelize.define('Alert', {
  type: { type: DataTypes.STRING, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  severity: { type: DataTypes.ENUM('Low', 'Medium', 'High'), allowNull: false },
  target: { type: DataTypes.JSONB, allowNull: true },
  lat: { type: DataTypes.FLOAT, allowNull: true },
  lng: { type: DataTypes.FLOAT, allowNull: true },
  meta: { type: DataTypes.JSONB, allowNull: true },
  sent_by: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'alerts',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

Alert.getRecent = async function (days = 7) {
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - days);

  return await this.findAll({
    where: {
      created_at: { [Op.gte]: sinceDate },
    },
    order: [['created_at', 'DESC']],
    attributes: [
      "id",
      "type",
      "message",
      "severity",
      "lat",
      "lng",
      "created_at",
    ],
  });
};

module.exports = Alert;
