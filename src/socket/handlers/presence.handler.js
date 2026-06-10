'use strict';

const presence = require('../../services/presence.service');

/**
 * Handlers de présence (requête ponctuelle de statut).
 * La diffusion online/offline est gérée à la (dé)connexion dans socket/index.js.
 */
function registerPresenceHandlers(io, socket) {
  // Permet au client de demander qui est en ligne parmi une liste d'ids.
  socket.on('presence:get', ({ userIds } = {}, ack) => {
    const list = Array.isArray(userIds) ? presence.filterOnline(userIds) : [];
    if (typeof ack === 'function') ack({ online: list });
  });
}

module.exports = { registerPresenceHandlers };
