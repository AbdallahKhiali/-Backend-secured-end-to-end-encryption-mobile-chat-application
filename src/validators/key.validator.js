'use strict';

const { z } = require('zod');

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'identifiant invalide');
const b64 = z.string().trim().min(20).max(200);

const oneTimePreKey = z.object({
  keyId: z.number().int().nonnegative(),
  publicKey: b64,
});

const publishBundleSchema = z.object({
  identityKey: b64,
  registrationId: z.number().int().nonnegative(),
  signedPreKey: z.object({
    keyId: z.number().int().nonnegative(),
    publicKey: b64,
    signature: z.string().trim().min(40).max(200),
  }),
  oneTimePreKeys: z.array(oneTimePreKey).max(200),
});

const replenishSchema = z.object({
  oneTimePreKeys: z.array(oneTimePreKey).min(1).max(200),
});

const userIdParamSchema = z.object({ userId: objectId });

module.exports = { publishBundleSchema, replenishSchema, userIdParamSchema };
