'use strict';

const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { httpError } = require('../utils/httpError');

const PARTICIPANT_FIELDS = 'username displayName avatarUrl lastSeenAt';
const SENDER_FIELDS = 'username displayName avatarUrl';

/** Vérifie que l'utilisateur est membre de la conversation. Retourne le doc. */
async function assertMember(conversationId, userId) {
  const conv = await Conversation.findById(conversationId);
  if (!conv) {
    throw httpError(404, 'CONVERSATION_NOT_FOUND', 'Conversation introuvable');
  }
  const isMember = conv.participants.some((p) => String(p) === String(userId));
  if (!isMember) {
    throw httpError(403, 'FORBIDDEN', 'Accès à la conversation refusé');
  }
  return conv;
}

/** Récupère (ou crée) la conversation directe entre deux utilisateurs. */
async function getOrCreateDirect(userId, otherUserId) {
  if (String(userId) === String(otherUserId)) {
    throw httpError(400, 'INVALID_TARGET', 'Conversation avec soi-même impossible');
  }

  const other = await User.findById(otherUserId);
  if (!other) {
    throw httpError(404, 'USER_NOT_FOUND', 'Utilisateur introuvable');
  }

  const pairKey = [String(userId), String(otherUserId)].sort().join('_');

  let conv = await Conversation.findOne({ pairKey });
  if (!conv) {
    conv = await Conversation.create({
      type: 'direct',
      participants: [userId, otherUserId],
      pairKey,
    });
  }

  await conv.populate('participants', PARTICIPANT_FIELDS);
  return conv.toJSON();
}

/** Liste les conversations de l'utilisateur (plus récente en premier). */
async function listConversations(userId) {
  const convs = await Conversation.find({ participants: userId })
    .populate('participants', PARTICIPANT_FIELDS)
    .sort({ updatedAt: -1 });
  return convs.map((c) => c.toJSON());
}

/**
 * Historique paginé par curseur (créé avant `cursor`).
 * Retourne { messages: [plus récent -> plus ancien], nextCursor }.
 */
async function getMessages(userId, conversationId, { cursor, limit } = {}) {
  await assertMember(conversationId, userId);

  const lim = Math.min(Number(limit) || 30, 100);
  const query = { conversation: conversationId };
  if (cursor) {
    query.createdAt = { $lt: new Date(cursor) };
  }

  const docs = await Message.find(query)
    .sort({ createdAt: -1 })
    .limit(lim + 1)
    .populate('sender', SENDER_FIELDS);

  const hasMore = docs.length > lim;
  const sliced = hasMore ? docs.slice(0, lim) : docs;
  const messages = sliced.map((m) => m.toJSON());
  const nextCursor = hasMore ? messages[messages.length - 1].createdAt : null;

  return { messages, nextCursor };
}

module.exports = {
  assertMember,
  getOrCreateDirect,
  listConversations,
  getMessages,
};
