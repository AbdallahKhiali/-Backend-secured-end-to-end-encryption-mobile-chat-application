'use strict';

const { z } = require('zod');

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'identifiant invalide');

const userIdParamSchema = z.object({ userId: objectId });

const setVerifiedSchema = z.object({
  identityKey: z.string().trim().min(20).max(200),
});

module.exports = { userIdParamSchema, setVerifiedSchema };
