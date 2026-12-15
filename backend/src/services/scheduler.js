// src/services/scheduler.js
// This module is imported once in server.js to register all cron jobs.
const cron = require('node-cron');
const { generatePredictions } = require('./predictionService');

// Run AI prediction engine every 30 minutes
cron.schedule('*/30 * * * *', async () => {
  console.log(`[Scheduler] Running disaster predictions at ${new Date().toISOString()}`);
  try {
    const alerts = await generatePredictions();
    console.log(`[Scheduler] Done — ${alerts.length} alert(s) generated`);
  } catch (err) {
    console.error('[Scheduler] Prediction error:', err.message);
  }
});

console.log('[Scheduler] Registered: predictions every 30 minutes');
