'use strict';

const { verifyAccessToken } = require('../utils/token');
const { httpError } = require('../utils/httpError');

/**
 * Authentification JWT : lit le header Authorization: Bearer <token>,
 * valide l'access token et attache req.user = { id }.
 */
function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return next(httpError(401, 'UNAUTHORIZED', 'Token d\'accès manquant'));
  }

  const token = header.slice(7).trim();
  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub };
    next();
  } catch (_err) {
    next(httpError(401, 'UNAUTHORIZED', 'Token d\'accès invalide ou expiré'));
  }
}

module.exports = { requireAuth };
