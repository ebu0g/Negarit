// Minimal translation wrapper using LibreTranslate or passthrough
const axios = require('axios');
const { TRANSLATE_PROVIDER, LIBRE_TRANSLATE_URL } = require('../config/env');

async function translateLibre(text, target) {
  try {
    const res = await axios.post(`${LIBRE_TRANSLATE_URL || 'https://libretranslate.com'}/translate`, {
      q: text,
      source: 'auto',
      target,
      format: 'text'
    }, { headers: { 'Content-Type': 'application/json' }});
    return res.data.translatedText || text;
  } catch (err) {
    console.error('Translate error', err);
    return text;
  }
}

module.exports.translate = async (text, targetLang = 'en') => {
  if (!text) return '';
  if ((TRANSLATE_PROVIDER || 'libre') === 'libre') return translateLibre(text, targetLang);
  return text;
};
