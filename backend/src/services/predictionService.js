// src/services/predictionService.js
const { getWeather, getEarthquakes } = require('./disasterAPIService');
const { broadcast } = require('./notificationService');
const Alert = require('../models/Alert');
const AiPrediction = require('../models/AiPrediction');

/**
 * Map probability to a risk label and colour.
 */
function riskLabel(probability) {
  if (probability >= 85) return 'Red';
  if (probability >= 60) return 'Yellow';
  return 'Green';
}

/**
 * Run the rules engine against live API data.
 * Saves results to ai_predictions, creates alerts, and broadcasts to citizens.
 *
 * Ethiopia centre-point: lat 9.145, lon 40.489673
 * (In production, loop over configured zones/regions)
 */
exports.generatePredictions = async () => {
  const lat = 9.145;
  const lon = 40.489673;
  const region = 'Ethiopia';

  const alertsCreated = [];

  try {
    const [weather, earthquakes] = await Promise.all([
      getWeather(lat, lon),
      getEarthquakes({
        starttime: new Date().toISOString().split('T')[0],
        minmagnitude: 4,
        latitude: lat,
        longitude: lon,
        maxradius: 10, // degrees
      }),
    ]);

    // ── Rule 1: Flood (precipitation > 50 mm/hr)
    if (weather?.hourly?.precipitation) {
      const maxRain = Math.max(...weather.hourly.precipitation);
      if (maxRain > 0) {
        const probability = Math.min(100, Math.round((maxRain / 80) * 100));
        const label = riskLabel(probability);

        const prediction = await AiPrediction.create({
          type: 'Flood',
          region,
          probability,
          risk_label: label,
          message: `Flood probability ${probability}% — max precipitation ${maxRain.toFixed(1)} mm/hr`,
          raw_data: { maxRain },
          alert_sent: false,
        });

        // Auto-alert if Red (≥85 %)
        if (label === 'Red') {
          const alert = await Alert.create({
            type: 'Flood',
            severity: 'High',
            message: prediction.message,
            target: { region },
            sent_by: null,
          });
          await broadcast({ region }, `[FLOOD ALERT] ${prediction.message}`);
          prediction.alert_sent = true;
          await prediction.save();
          alertsCreated.push(alert);
        }
      }
    }

    // ── Rule 2: Fire (temperature > 40 °C + low rainfall)
    if (weather?.hourly?.temperature_2m) {
      const maxTemp = Math.max(...weather.hourly.temperature_2m);
      const totalRain = weather.hourly.precipitation
        ? weather.hourly.precipitation.reduce((s, v) => s + v, 0)
        : 999;

      if (maxTemp > 40 && totalRain < 5) {
        const probability = Math.min(100, Math.round(((maxTemp - 40) / 20) * 100 + 50));
        const label = riskLabel(probability);

        const prediction = await AiPrediction.create({
          type: 'Fire',
          region,
          probability,
          risk_label: label,
          message: `Fire probability ${probability}% — temp ${maxTemp.toFixed(1)} °C, rain ${totalRain.toFixed(1)} mm`,
          raw_data: { maxTemp, totalRain },
          alert_sent: false,
        });

        if (label === 'Red') {
          const alert = await Alert.create({
            type: 'Fire',
            severity: 'High',
            message: prediction.message,
            target: { region },
            sent_by: null,
          });
          await broadcast({ region }, `[FIRE ALERT] ${prediction.message}`);
          prediction.alert_sent = true;
          await prediction.save();
          alertsCreated.push(alert);
        }
      }
    }

    // ── Rule 3: Earthquake (magnitude ≥ 5)
    if (earthquakes?.features) {
      for (const eq of earthquakes.features) {
        const mag = eq.properties?.mag || 0;
        if (mag >= 5) {
          const probability = Math.min(100, Math.round(((mag - 5) / 4) * 100 + 60));
          const label = riskLabel(probability);
          const place = eq.properties?.place || region;

          const prediction = await AiPrediction.create({
            type: 'Earthquake',
            region: place,
            probability,
            risk_label: label,
            message: `Earthquake M${mag.toFixed(1)} detected near ${place}`,
            raw_data: eq.properties,
            alert_sent: false,
          });

          if (label === 'Red' || label === 'Yellow') {
            const alert = await Alert.create({
              type: 'Earthquake',
              severity: label === 'Red' ? 'High' : 'Medium',
              message: prediction.message,
              target: { region },
              sent_by: null,
            });
            await broadcast({ region }, `[EARTHQUAKE ALERT] ${prediction.message}`);
            prediction.alert_sent = true;
            await prediction.save();
            alertsCreated.push(alert);
          }
        }
      }
    }

    console.log(`Prediction run complete — ${alertsCreated.length} alerts generated`);
    return alertsCreated;
  } catch (err) {
    console.error('generatePredictions error:', err.message);
    return [];
  }
};
