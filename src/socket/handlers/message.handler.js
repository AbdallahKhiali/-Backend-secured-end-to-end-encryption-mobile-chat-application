'use strict';

const messageService = require('../../services/message.service');
const presence = require('../../services/presence.service');

const room = (conversationId) => `conversation:${conversationId}`;

/**
 * Handlers temps réel des messages.
 * @param {import('socket.io').Server} io
 * @param {import('socket.io').Socket} socket
 */
function registerMessageHandlers(io, socket) {
  const userId = socket.userId;

  // Rejoindre / quitter dynamiquement une room de conversation.
  socket.on('conversation:join', ({ conversationId } = {}) => {
    if (conversationId) socket.join(room(conversationId));
  });
  socket.on('conversation:leave', ({ conversationId } = {}) => {
    if (conversationId) socket.leave(room(conversationId));
  });

  // Envoi d'un message : persiste -> ACK à l'expéditeur -> diffuse aux autres.
  socket.on('message:send', async (payload = {}, ack) => {
    try {
      const { conversationId, body, messageType, header, prekey, clientTempId } = payload;
      const { message, recipients } = await messageService.createMessage({
        conversationId,
        senderId: userId,
        body,
        messageType,
        header,
        prekey,
        clientTempId,
      });

      // ACK : confirme la sauvegarde et renvoie le message définitif.
      if (typeof ack === 'function') {
        ack({ ok: true, clientTempId, message });
      }

      // Diffusion aux autres membres présents dans la room.
      socket.to(room(conversationId)).emit('message:new', { message });

      // Accusé de réception : si au moins un destinataire est en ligne,
      // on passe le message à "delivered" et on notifie la room.
      const onlineRecipients = presence.filterOnline(recipients);
      if (onlineRecipients.length > 0) {
        const { status } = await messageService.markDelivered(message.id);
        io.to(room(conversationId)).emit('message:delivered', {
          conversationId,
          messageId: message.id,
          status,
        });
      }
    } catch (err) {
      if (typeof ack === 'function') {
        ack({ ok: false, error: { code: err.code || 'ERROR', message: err.message } });
      }
    }
  });

  // Accusé de lecture : marque les messages reçus comme lus.
  socket.on('message:read', async ({ conversationId, messageIds } = {}) => {
    try {
      if (!conversationId) return;
      await messageService.markRead({ conversationId, userId, messageIds });
      io.to(room(conversationId)).emit('message:read', {
        conversationId,
        messageIds: messageIds || null,
        by: userId,
      });
    } catch (_err) {
      // Lecture non critique : on ignore silencieusement.
    }
  });
}

module.exports = { registerMessageHandlers };
