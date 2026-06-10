'use strict';

const { Server } = require('socket.io');
const { env } = require('./env');
const { registerSocketHandlers } = require('../socket');

/**
 * Initialise Socket.IO sur le serveur HTTP existant.
 * @param {import('http').Server} httpServer
 * @returns {import('socket.io').Server}
 */
function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(','),
    },
  });

  registerSocketHandlers(io);
  return io;
}

module.exports = { initSocket };
