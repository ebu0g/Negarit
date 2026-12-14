// Simple zone calculator - convert a risk probability or rainfall into zone
// risk: number in 0..100 or precipitation in mm
exports.getZoneFromPrecipitation = (precipMm) => {
  if (precipMm >= 100) return 'danger';
  if (precipMm >= 50) return 'caution';
  if (precipMm > 0) return 'warning';
  return 'safe';
};

exports.probabilityToZone = (prob) => {
  if (prob >= 85) return 'danger';
  if (prob >= 60) return 'caution';
  if (prob >= 30) return 'warning';
  return 'safe';
};
