const cron = require('node-cron');
const { generatePredictions } = require('./predictionService');

// Run prediction every 30 minutes
cron.schedule('*/30 * * * *', async () => {
  console.log('Running automatic disaster predictions...');
  const alerts = await generatePredictions();
  console.log(`Generated ${alerts.length} alerts`);
});
