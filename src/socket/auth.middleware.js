'use strict';

const { verifyAccessToken } = require('../utils/token');

/**
 * Authentifie le handshake Socket.IO : le client passe le JWT dans
 * `socket.handshake.auth.token`. On attache socket.userId si valide.
 */
function socketAuth(socket, next) {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('UNAUTHORIZED'));
    }
    const payload = verifyAccessToken(token);
    socket.userId = payload.sub;
    next();
  } catch (_err) {
    next(new Error('UNAUTHORIZED'));
  }
}

module.exports = { socketAuth };
