'use strict';

const http = require('http');

const { env, assertEnv } = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const { initSocket } = require('./config/socket');
const { createApp } = require('./app');

async function bootstrap() {
  assertEnv();
  await connectDB();

  const app = createApp();
  const httpServer = http.createServer(app);

  // Attache Socket.IO au même serveur HTTP
  initSocket(httpServer);

  httpServer.listen(env.port, () => {
    console.log(`[server] En écoute sur http://localhost:${env.port} (${env.nodeEnv})`);
  });

  // Arrêt propre
  const shutdown = async (signal) => {
    console.log(`\n[server] ${signal} reçu, arrêt...`);
    httpServer.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[server] Échec du démarrage:', err);
  process.exit(1);
});
