const axios = require('axios');

// Fetch weather forecast from Open-Meteo
exports.getWeather = async (lat, lon) => {
  try {
    const res = await axios.get(`https://api.open-meteo.com/v1/forecast`, {
      params: {
        latitude: lat,
        longitude: lon,
        hourly: 'precipitation,temperature_2m',
        timezone: 'Africa/Addis_Ababa'
      }
    });
    return res.data;
  } catch (err) {
    console.error('Weather API Error:', err);
    return null;
  }
};

// Fetch earthquake data from USGS
exports.getEarthquakes = async (params) => {
  try {
    const res = await axios.get('https://earthquake.usgs.gov/fdsnws/event/1/query', {
      params: {
        format: 'geojson',
        ...params
      }
    });
    return res.data;
  } catch (err) {
    console.error('Earthquake API Error:', err);
    return null;
  }
};
