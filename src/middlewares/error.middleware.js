'use strict';

/** 404 — route non trouvée. */
function notFound(req, res, _next) {
  res.status(404).json({
    data: null,
    error: { code: 'NOT_FOUND', message: `Route introuvable: ${req.method} ${req.originalUrl}` },
  });
}

/** Gestionnaire d'erreurs centralisé (dernier middleware). */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'Erreur interne du serveur';

  if (status >= 500) {
    console.error('[error]', err);
  }

  res.status(status).json({ data: null, error: { code, message } });
}

module.exports = { notFound, errorHandler };
