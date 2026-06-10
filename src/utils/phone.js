'use strict';

const crypto = require('crypto');

// Format E.164 : '+' suivi de 7 à 15 chiffres (indicatif pays inclus).
const E164_REGEX = /^\+[1-9]\d{6,14}$/;

/** SHA-256 (hex) d'un numéro normalisé E.164 — sert au matching de contacts. */
function hashPhone(e164) {
  return crypto.createHash('sha256').update(e164).digest('hex');
}

module.exports = { E164_REGEX, hashPhone };
