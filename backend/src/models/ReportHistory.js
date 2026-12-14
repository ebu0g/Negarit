const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Report = require("./Report");

const ReportHistory = sequelize.define(
  "ReportHistory",
  {
    report_id: { type: DataTypes.INTEGER, allowNull: false },
    action: { type: DataTypes.STRING, allowNull: false },
    performed_by: { type: DataTypes.STRING, allowNull: false },
    timestamp: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    notes: { type: DataTypes.TEXT },
  },
  {
    tableName: "report_histories", // 👈 use snake_case to match PostgreSQL
    timestamps: false,
  }
);

ReportHistory.belongsTo(Report, { as: "report", foreignKey: "report_id" });
Report.hasMany(ReportHistory, { as: "history", foreignKey: "report_id" });

module.exports = ReportHistory;
