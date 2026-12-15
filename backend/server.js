// backend/server.js
require('dotenv').config(); // ✅ MUST be first — loads .env before anything else

const express = require('express');
const cors = require('cors');
const path = require('path');
const { createLogger, transports, format } = require('winston');
const morgan = require('morgan');

// ── Sequelize sync (creates tables if they don't exist)
const sequelize = require('./src/config/db');
require('./src/models/User');
require('./src/models/Alert');
require('./src/models/Report');
require('./src/models/LearningContent');
require('./src/models/Log');
require('./src/models/ReportHistory');
require('./src/models/AiPrediction');

(async () => {
  try {
    await sequelize.sync({ alter: true }); // alter=true adds missing columns safely
    console.log('✅ Database synced');
  } catch (err) {
    console.error('❌ Database sync error:', err.message);
  }
})();

// ── Start the scheduler (disaster predictions every 30 min)
require('./src/services/scheduler');

const app = express();
const PORT = process.env.PORT || 5002;

// ── Winston logger
const logger = createLogger({
  level: 'info',
  format: format.combine(format.timestamp(), format.simple()),
  transports: [new transports.Console()],
});

// ── Morgan HTTP logging → Winston
app.use(morgan('combined', {
  stream: { write: (msg) => logger.info(msg.trim()) },
}));

// ── CORS
app.use(cors({ origin: '*', credentials: true }));

// ── Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Health check
app.get('/', (req, res) => {
  res.json({ success: true, message: '🚀 Negarit backend is running!' });
});

// ── Routes
app.use('/api/auth',           require('./src/routes/authRoutes'));
app.use('/api/users',          require('./src/routes/userRoutes'));
app.use('/api/reports',        require('./src/routes/reportRoutes'));
app.use('/api/alerts',         require('./src/routes/alertRoutes'));
app.use('/api/learning',       require('./src/routes/learningRoutes'));
app.use('/api/main-admin',     require('./src/routes/mainAdminRoutes'));
app.use('/api/technical-admin',require('./src/routes/technicalAdminRoutes'));
app.use('/api/super-admin',    require('./src/routes/superAdminRoutes'));

// ── Global error handler
app.use(require('./src/middleware/errorHandler'));

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});

module.exports = app;
