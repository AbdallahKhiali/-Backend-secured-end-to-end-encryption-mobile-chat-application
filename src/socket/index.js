'use strict';

const { socketAuth } = require('./auth.middleware');
const presence = require('../services/presence.service');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const { registerMessageHandlers } = require('./handlers/message.handler');
const { registerPresenceHandlers } = require('./handlers/presence.handler');

const userRoom = (id) => `user:${id}`;
const convRoom = (id) => `conversation:${id}`;

/**
 * Enregistre l'authentification et le cycle de vie des connexions Socket.IO.
 * @param {import('socket.io').Server} io
 */
function registerSocketHandlers(io) {
  io.use(socketAuth);

  io.on('connection', async (socket) => {
    const userId = socket.userId;
    console.log(`[socket] connecté: ${socket.id} (user ${userId})`);

    // Room personnelle (notifications ciblées) + présence.
    socket.join(userRoom(userId));
    const isFirstConnection = presence.addSocket(userId, socket.id);

    // Rejoindre les rooms de toutes ses conversations.
    const conversations = await Conversation.find({ participants: userId }).select(
      'participants'
    );
    conversations.forEach((c) => socket.join(convRoom(c._id)));

    // Utilisateurs "liés" (partageant une conversation) à notifier.
    const related = new Set();
    conversations.forEach((c) =>
      c.participants.forEach((p) => {
        if (String(p) !== String(userId)) related.add(String(p));
      })
    );

    // Envoyer à ce socket la liste des utilisateurs liés actuellement en ligne.
    socket.emit('presence:list', { online: presence.filterOnline([...related]) });

    // Prévenir les autres que cet utilisateur vient de passer en ligne.
    if (isFirstConnection) {
      related.forEach((id) =>
        io.to(userRoom(id)).emit('presence:update', { userId, status: 'online' })
      );
    }

    // Brancher les handlers métier.
    registerMessageHandlers(io, socket);
    registerPresenceHandlers(io, socket);

    socket.on('disconnect', async (reason) => {
      console.log(`[socket] déconnecté: ${socket.id} (${reason})`);
      const isLastConnection = presence.removeSocket(userId, socket.id);
      if (isLastConnection) {
        const lastSeenAt = new Date();
        await User.findByIdAndUpdate(userId, { lastSeenAt }).catch(() => {});
        related.forEach((id) =>
          io
            .to(userRoom(id))
            .emit('presence:update', { userId, status: 'offline', lastSeenAt })
        );
      }
    });
  });
}

module.exports = { registerSocketHandlers };
