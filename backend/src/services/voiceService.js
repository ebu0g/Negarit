// Voice call / TTS wrapper (Asterisk / FreeSWITCH / Twilio)
const { VOICE_PROVIDER } = require('../config/env');

async function makeConsoleCall(phone, message) {
  console.log(`VOICE CALL -> ${phone}: ${message}`);
  return true;
}

async function makeTwilioCall(phone, message) {
  console.log('[Twilio Voice] would call:', phone, message);
  return true;
}

module.exports.makeCall = async (phone, message) => {
  if (!phone) return false;
  if ((VOICE_PROVIDER || 'console') === 'twilio') return makeTwilioCall(phone, message);
  return makeConsoleCall(phone, message);
};
