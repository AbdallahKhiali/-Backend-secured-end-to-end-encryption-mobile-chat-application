'use strict';

const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

/** Signe un access token court (payload minimal : sub = userId). */
function signAccessToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpires,
  });
}

/** Signe un refresh token (porte un jti pour la rotation/révocation). */
function signRefreshToken(userId, jti) {
  return jwt.sign({ sub: String(userId), jti }, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpires,
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.jwt.accessSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwt.refreshSecret);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
