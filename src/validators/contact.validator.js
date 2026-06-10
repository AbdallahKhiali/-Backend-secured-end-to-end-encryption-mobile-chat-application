'use strict';

const { z } = require('zod');

// Identifiant MongoDB (24 caractères hexadécimaux).
const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'identifiant invalide');

const searchSchema = z.object({
  q: z.string().trim().min(1, 'recherche: 1 caractère minimum').max(50),
});

const addContactSchema = z.object({
  contactUserId: objectId,
  alias: z.string().trim().max(50).optional(),
});

const contactIdParamSchema = z.object({
  id: objectId,
});

const syncSchema = z.object({
  contacts: z
    .array(
      z.object({
        hash: z.string().regex(/^[a-f0-9]{64}$/, 'hash SHA-256 hex attendu'),
        name: z.string().trim().max(80).optional(),
      })
    )
    .max(5000),
});

module.exports = { searchSchema, addContactSchema, contactIdParamSchema, syncSchema };
