'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { env } = require('./config/env');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middlewares/error.middleware');

/**
 * Construit l'application Express (sans écouter de port).
 * Séparé de server.js pour faciliter les tests.
 */
function createApp() {
  const app = express();

  // Sécurité & utilitaires de base
  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(','),
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  // Healthcheck
  app.get('/api/v1/health', (_req, res) => {
    res.json({ data: { status: 'ok', uptime: process.uptime() }, error: null });
  });

  // Routes applicatives (squelette)
  app.use('/api/v1', routes);

  // Gestion des erreurs (toujours en dernier)
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
