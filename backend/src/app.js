const express = require('express');
const app = express();
const cors = require('cors');

const authRoutes = require('./routes/userRoutes');
const alertRoutes = require('./routes/alertRoutes');
const reportRoutes = require('./routes/reportRoutes');
const learningRoutes = require('./routes/learningRoutes');

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/learning', learningRoutes);

app.get('/', (req, res) => res.send('Disaster Management API Running'));

module.exports = app;
