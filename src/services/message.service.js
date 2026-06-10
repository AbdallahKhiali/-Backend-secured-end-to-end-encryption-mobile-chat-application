'use strict';

const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { assertMember } = require('./conversation.service');
const { httpError } = require('../utils/httpError');

const SENDER_FIELDS = 'username displayName avatarUrl';

/**
 * Crée et persiste un message, met à jour l'aperçu de la conversation.
 * Retourne le message (peuplé) et la liste des destinataires.
 */
async function createMessage({
  conversationId,
  senderId,
  body,
  messageType,
  header,
  prekey,
  clientTempId,
}) {
  // `body` est un ciphertext base64 ; on vérifie seulement sa présence.
  const ciphertext = (body || '').trim();
  if (!ciphertext) {
    throw httpError(400, 'EMPTY_MESSAGE', 'Le message est vide');
  }

  const conv = await assertMember(conversationId, senderId);

  const message = await Message.create({
    conversation: conversationId,
    sender: senderId,
    body: ciphertext,
    contentType: 'e2ee',
    messageType: messageType === 'prekey' ? 'prekey' : 'normal',
    header: header || null,
    prekey: prekey || null,
    clientTempId: clientTempId || null,
    status: 'sent',
  });

  // Aperçu dénormalisé : reste chiffré, le serveur ne peut pas le lire.
  conv.lastMessage = { body: ciphertext, sender: senderId, sentAt: message.createdAt };
  conv.markModified('lastMessage');
  await conv.save();

  await message.populate('sender', SENDER_FIELDS);

  const recipients = conv.participants
    .map((p) => String(p))
    .filter((id) => id !== String(senderId));

  return { message: message.toJSON(), recipients };
}

/** Marque un message comme distribué (accusé de réception). */
async function markDelivered(messageId) {
  const message = await Message.findById(messageId);
  if (!message) return { status: 'sent' };
  if (message.status === 'sent') {
    message.status = 'delivered';
    await message.save();
  }
  return { status: message.status };
}

/**
 * Marque comme lus les messages reçus par `userId` dans la conversation
 * (accusé de lecture). Si `messageIds` est fourni, se limite à ceux-ci.
 */
async function markRead({ conversationId, userId, messageIds }) {
  const filter = { conversation: conversationId, sender: { $ne: userId } };
  if (Array.isArray(messageIds) && messageIds.length > 0) {
    filter._id = { $in: messageIds };
  }

  await Message.updateMany(filter, {
    $set: { status: 'read' },
    $addToSet: { readBy: { user: userId } },
  });
}

module.exports = { createMessage, markDelivered, markRead };
