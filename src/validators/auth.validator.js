'use strict';

const { z } = require('zod');

const phoneNumber = z
  .string()
  .trim()
  .regex(/^\+[1-9]\d{6,14}$/, 'numéro invalide (format E.164 attendu, ex: +48612345678)');

const registerSchema = z.object({
  phoneNumber,
  password: z.string().min(8, 'password: 8 caractères minimum').max(128),
  displayName: z.string().trim().min(1).max(50).optional(),
});

const loginSchema = z.object({
  phoneNumber,
  password: z.string().min(1, 'password requis'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'refreshToken requis'),
});

const logoutSchema = refreshSchema;

module.exports = { registerSchema, loginSchema, refreshSchema, logoutSchema };
