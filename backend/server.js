// backend/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config;

const app = express();
const PORT = process.env.PORT || 5002;

// ✅ CORS MUST come before routes
app.use(cors({ origin: 'http://localhost:5174', credentials: true }));

// ✅ Body parsing middleware
// Increase JSON body limit to 10MB (adjust as needed)
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" })); // for form-data without files

// ✅ Import routes
const alertRoutes = require('./src/routes/alertRoutes');
const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const reportRoutes = require('./src/routes/reportRoutes');
const learningRoutes = require('./src/routes/learningRoutes');
const mainAdminRoutes = require('./src/routes/mainAdminRoutes');
const technicalAdminRoutes = require('./src/routes/technicalAdminRoutes');
const superAdminRoutes = require('./src/routes/superAdminRoutes');


app.get('/', (req, res) => {
  res.send('🚀 Negarit backend server is running!');
});
 
// ✅ API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/main-admin', mainAdminRoutes);
app.use('/api/technical-admin', technicalAdminRoutes);
app.use('/api/super-admin', superAdminRoutes);

// ✅ Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});


