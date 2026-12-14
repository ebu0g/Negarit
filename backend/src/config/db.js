// src/config/db.js
const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'postgres',
    logging: false, // set to console.log for debugging
  }
);

// Test connection
(async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL DB via Sequelize');
  } catch (err) {
    console.error('Sequelize connection error:', err);
  }
})();

module.exports = sequelize;
