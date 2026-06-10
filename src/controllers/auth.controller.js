'use strict';

const authService = require('../services/auth.service');

/**
 * Contrôleurs auth : adaptateurs HTTP -> service.
 * Aucune logique métier ici (extraction des entrées + format de réponse).
 */

async function register(req, res, next) {
  try {
    const result = await authService.register(req.body);
    res.status(201).json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const result = await authService.refresh(req.body);
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    await authService.logout(req.body);
    res.json({ data: { success: true }, error: null });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.me(req.user.id);
    res.json({ data: { user }, error: null });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, refresh, logout, me };
