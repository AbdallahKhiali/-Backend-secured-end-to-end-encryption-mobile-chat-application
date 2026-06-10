'use strict';

const keyService = require('../services/key.service');

async function publishBundle(req, res, next) {
  try {
    const result = await keyService.publishBundle(req.user.id, req.body);
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

async function getBundle(req, res, next) {
  try {
    const result = await keyService.getBundle(req.params.userId);
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

async function getIdentity(req, res, next) {
  try {
    const result = await keyService.getIdentity(req.params.userId);
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

async function replenish(req, res, next) {
  try {
    const result = await keyService.replenish(req.user.id, req.body.oneTimePreKeys);
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

async function count(req, res, next) {
  try {
    const result = await keyService.count(req.user.id);
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

module.exports = { publishBundle, getBundle, getIdentity, replenish, count };
