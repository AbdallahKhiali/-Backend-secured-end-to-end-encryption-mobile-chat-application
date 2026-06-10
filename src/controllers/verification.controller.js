'use strict';

const verificationService = require('../services/verification.service');

async function getStatus(req, res, next) {
  try {
    const result = await verificationService.getStatus(req.user.id, req.params.userId);
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

async function setVerified(req, res, next) {
  try {
    const result = await verificationService.setVerified(
      req.user.id,
      req.params.userId,
      req.body.identityKey
    );
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

async function setUnverified(req, res, next) {
  try {
    const result = await verificationService.setUnverified(req.user.id, req.params.userId);
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStatus, setVerified, setUnverified };
