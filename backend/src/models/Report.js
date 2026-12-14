const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");
const Alert = require("./Alert");

const Report = sequelize.define(
  "Report",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    type: {
      type: DataTypes.ENUM("Flood", "Fire", "Earthquake", "Landslide", "Other"),
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    urgency: {
      type: DataTypes.ENUM("low", "medium", "high", "critical"),
      defaultValue: "low",
    },

    status: {
      type: DataTypes.ENUM(
        "Pending",
        "In Progress",
        "Assigned",
        "Verified",
        "Partial",
        "Safe",
        "Resolved",
        "Draft" // 🆕 allows “Save as Draft” option
      ),
      defaultValue: "Pending",
    },

    region: DataTypes.STRING,
    city: DataTypes.STRING,
    woreda: DataTypes.STRING,
    kebele: DataTypes.STRING,

photo_url: {
  type: DataTypes.JSONB, // ✅ PostgreSQL supports this
  allowNull: true,
  defaultValue: [],
},
    reporter_id: DataTypes.INTEGER, // Citizen who submitted the report
    assigned_admin_id: DataTypes.INTEGER, // Technical Admin assigned
    verified_by_admin_id: DataTypes.INTEGER, // Main Admin verified
    intervened_by_super_admin_id: DataTypes.INTEGER, // Super Admin if needed

    notes: DataTypes.TEXT, // Field observations

    // 🆕 FRONTEND-ALIGNED FIELDS
    recommended_actions: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    weather: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    impact: {
      type: DataTypes.STRING,
      allowNull: true, // e.g., "15 people affected, 2 sq km"
    },

    alert_id: {
      type: DataTypes.INTEGER,
      allowNull: true, // related alert ID if any
    },
  },

  {
    tableName: "reports", // ✅ matches PostgreSQL table
    freezeTableName: true, // prevents pluralizing
    timestamps: true,
    underscored: true, // uses created_at, updated_at
  }
);

//
// 🧩 Associations
//
Report.belongsTo(User, { as: "reporter", foreignKey: "reporter_id" });
User.hasMany(Report, { as: "reports", foreignKey: "reporter_id" });

Report.belongsTo(User, { as: "verifier", foreignKey: "verified_by_admin_id" });
User.hasMany(Report, { as: "verifications", foreignKey: "verified_by_admin_id" });

// Report model associations
Report.belongsTo(User, { as: "assignedAdmin", foreignKey: "assigned_admin_id" });
//Report.belongsTo(User, { as: "reporter", foreignKey: "reporter_id" });

Report.belongsTo(Alert, { as: "alert", foreignKey: "alert_id" });
Alert.hasMany(Report, { as: "reports", foreignKey: "alert_id" });

module.exports = Report;
