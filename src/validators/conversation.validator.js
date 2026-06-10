'use strict';

const { z } = require('zod');

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'identifiant invalide');

const createConversationSchema = z.object({
  userId: objectId, // l'autre participant (conversation directe)
});

const conversationIdParamSchema = z.object({
  id: objectId,
});

const messagesQuerySchema = z.object({
  cursor: z.string().datetime().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

module.exports = {
  createConversationSchema,
  conversationIdParamSchema,
  messagesQuerySchema,
};
