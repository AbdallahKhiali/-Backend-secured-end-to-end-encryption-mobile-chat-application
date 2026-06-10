'use strict';

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const { httpError } = require('../utils/httpError');
const { hashPhone } = require('../utils/phone');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../utils/token');

const BCRYPT_ROUNDS = 10;

/**
 * Émet une nouvelle paire de tokens pour un utilisateur, enregistre le
 * jti du refresh token en base (et purge les tokens expirés).
 */
async function issueTokens(user) {
  const jti = crypto.randomUUID();
  const accessToken = signAccessToken(user.id);
  const refreshToken = signRefreshToken(user.id, jti);

  const { exp } = jwt.decode(refreshToken);

  // Purge des refresh tokens expirés + ajout du nouveau
  user.refreshTokens = user.refreshTokens.filter((t) => t.expiresAt > new Date());
  user.refreshTokens.push({ jti, expiresAt: new Date(exp * 1000) });
  await user.save();

  return { accessToken, refreshToken };
}

/** Inscription par numéro de téléphone : crée l'utilisateur + tokens. */
async function register({ phoneNumber, password, displayName }) {
  const phoneHash = hashPhone(phoneNumber);

  const existing = await User.findOne({ phoneNumber });
  if (existing) {
    throw httpError(409, 'USER_EXISTS', 'Ce numéro est déjà utilisé');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({
    phoneNumber,
    phoneHash,
    passwordHash,
    displayName: displayName || phoneNumber,
  });

  const tokens = await issueTokens(user);
  return { user: user.toJSON(), ...tokens };
}

/** Connexion par numéro de téléphone. */
async function login({ phoneNumber, password }) {
  const user = await User.findOne({ phoneNumber });
  if (!user) {
    throw httpError(401, 'INVALID_CREDENTIALS', 'Identifiants invalides');
  }

  const ok = await user.comparePassword(password);
  if (!ok) {
    throw httpError(401, 'INVALID_CREDENTIALS', 'Identifiants invalides');
  }

  const tokens = await issueTokens(user);
  return { user: user.toJSON(), ...tokens };
}

/**
 * Rotation du refresh token : vérifie la signature, contrôle que le jti
 * est toujours valide en base, le révoque et en émet un nouveau.
 */
async function refresh({ refreshToken }) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (_err) {
    throw httpError(401, 'INVALID_REFRESH', 'Refresh token invalide ou expiré');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw httpError(401, 'INVALID_REFRESH', 'Refresh token invalide');
  }

  const index = user.refreshTokens.findIndex((t) => t.jti === payload.jti);
  if (index === -1) {
    // jti absent : token déjà utilisé/révoqué (réutilisation détectée)
    throw httpError(401, 'REFRESH_REVOKED', 'Refresh token révoqué');
  }

  // Rotation : on retire l'ancien jti avant d'en émettre un nouveau
  user.refreshTokens.splice(index, 1);
  const tokens = await issueTokens(user);
  return { user: user.toJSON(), ...tokens };
}

/** Déconnexion : révoque le refresh token fourni (par jti). */
async function logout({ refreshToken }) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (_err) {
    // Token invalide : rien à révoquer, on considère la déconnexion faite
    return;
  }

  const user = await User.findById(payload.sub);
  if (!user) return;

  user.refreshTokens = user.refreshTokens.filter((t) => t.jti !== payload.jti);
  await user.save();
}

/** Profil de l'utilisateur courant. */
async function me(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw httpError(404, 'USER_NOT_FOUND', 'Utilisateur introuvable');
  }
  return user.toJSON();
}

module.exports = { register, login, refresh, logout, me };
