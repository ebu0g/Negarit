const { getWeather, getEarthquakes } = require('./disasterAPIService');
const pool = require('../config/db');
const { broadcast } = require('./notificationService');

// Main prediction engine
exports.generatePredictions = async () => {
  try {
    // Example coordinates for Ethiopia (Addis Ababa)
    const lat = 9.145;
    const lon = 40.489673;

    const weather = await getWeather(lat, lon);
    const earthquakes = await getEarthquakes({ starttime: new Date().toISOString().split('T')[0], minmagnitude: 4 });

    const alerts = [];

    // 1️⃣ Flood alert rule
    if (weather?.hourly?.precipitation) {
      const highRain = weather.hourly.precipitation.some(v => v > 50); // mm/hr threshold
      if (highRain) alerts.push({ type: 'Flood', message: 'High flood risk detected!' });
    }

    // 2️⃣ Fire alert rule (high temperature + dryness)
    if (weather?.hourly?.temperature_2m) {
      const highTemp = weather.hourly.temperature_2m.some(t => t > 40); // Celsius
      if (highTemp) alerts.push({ type: 'Fire', message: 'High fire risk detected!' });
    }

    // 3️⃣ Earthquake alert rule
    if (earthquakes?.features && earthquakes.features.length > 0) {
      earthquakes.features.forEach(eq => {
        if (eq.properties.mag >= 5) {
          alerts.push({ type: 'Earthquake', message: `Earthquake detected: Magnitude ${eq.properties.mag}` });
        }
      });
    }

    // Save alerts to DB & broadcast
    for (let alert of alerts) {
      const dbAlert = await pool.query(
        `INSERT INTO alerts (type, message, created_at) VALUES ($1,$2,NOW()) RETURNING *`,
        [alert.type, alert.message]
      );

      // Notify all verified citizens
      const users = await pool.query("SELECT * FROM users WHERE role='citizen' AND verified=true");
      await broadcast(users.rows, alert.message);
    }

    return alerts;
  } catch (err) {
    console.error('Prediction Service Error:', err);
    return [];
  }
};
