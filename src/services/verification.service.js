'use strict';

const Verification = require('../models/Verification');
const User = require('../models/User');
const { httpError } = require('../utils/httpError');

/** Statut de vérification courant entre l'utilisateur et un pair. */
async function getStatus(ownerId, peerUserId) {
  const v = await Verification.findOne({ owner: ownerId, peerUser: peerUserId });
  if (!v) return { verified: false, identityKey: null, verifiedAt: null };
  return { verified: v.verified, identityKey: v.identityKey, verifiedAt: v.verifiedAt };
}

/** Marque un pair comme vérifié (après comparaison du Safety Number). */
async function setVerified(ownerId, peerUserId, identityKey) {
  const peer = await User.findById(peerUserId).select('_id');
  if (!peer) throw httpError(404, 'USER_NOT_FOUND', 'Utilisateur introuvable');

  const v = await Verification.findOneAndUpdate(
    { owner: ownerId, peerUser: peerUserId },
    { verified: true, identityKey: identityKey || null, verifiedAt: new Date() },
    { new: true, upsert: true }
  );
  return { verified: v.verified, identityKey: v.identityKey, verifiedAt: v.verifiedAt };
}

/** Annule la vérification d'un pair. */
async function setUnverified(ownerId, peerUserId) {
  await Verification.findOneAndUpdate(
    { owner: ownerId, peerUser: peerUserId },
    { verified: false, verifiedAt: null },
    { upsert: true }
  );
  return { verified: false };
}

module.exports = { getStatus, setVerified, setUnverified };
