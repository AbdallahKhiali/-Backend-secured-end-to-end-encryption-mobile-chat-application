'use strict';

const User = require('../models/User');
const { httpError } = require('../utils/httpError');

/**
 * Publie le key bundle de l'utilisateur (identité + signed prekey + lot
 * de one-time prekeys). Le serveur ne stocke que des clés PUBLIQUES.
 */
async function publishBundle(userId, { identityKey, registrationId, signedPreKey, oneTimePreKeys }) {
  const user = await User.findById(userId);
  if (!user) throw httpError(404, 'USER_NOT_FOUND', 'Utilisateur introuvable');

  user.identityKey = identityKey;
  user.registrationId = registrationId;
  user.signedPreKey = signedPreKey;
  // REMPLACE (et non concat) le stock : une publication complète correspond
  // au lot de one-time prekeys dont l'appareil possède les clés PRIVÉES.
  // Sinon, après une réinstallation (Keychain conservé mais AsyncStorage vidé),
  // le serveur servirait une vieille OPK publique dont la privée est perdue
  // -> X3DH divergent -> "message illisible". Le réapprovisionnement
  // (replenish) reste un ajout incrémental de clés dont les privées existent.
  user.oneTimePreKeys = oneTimePreKeys || [];
  await user.save();

  return { published: true, oneTimePreKeyCount: user.oneTimePreKeys.length };
}

/**
 * Renvoie un prekey bundle pour initier une session X3DH, en CONSOMMANT
 * (supprimant) une one-time prekey du stock du destinataire.
 */
async function getBundle(targetUserId) {
  const user = await User.findById(targetUserId);
  if (!user || !user.identityKey || !user.signedPreKey) {
    throw httpError(404, 'NO_BUNDLE', 'Aucun key bundle pour cet utilisateur');
  }

  let oneTimePreKey = null;
  if (user.oneTimePreKeys && user.oneTimePreKeys.length > 0) {
    const opk = user.oneTimePreKeys.shift(); // usage unique
    oneTimePreKey = { keyId: opk.keyId, publicKey: opk.publicKey };
    await user.save();
  }

  return {
    userId: String(user._id),
    identityKey: user.identityKey,
    registrationId: user.registrationId,
    signedPreKey: {
      keyId: user.signedPreKey.keyId,
      publicKey: user.signedPreKey.publicKey,
      signature: user.signedPreKey.signature,
    },
    oneTimePreKey,
  };
}

/** Récupère uniquement l'identity key d'un utilisateur (sans consommer d'OPK). */
async function getIdentity(targetUserId) {
  const user = await User.findById(targetUserId).select('identityKey registrationId');
  if (!user || !user.identityKey) {
    throw httpError(404, 'NO_BUNDLE', 'Aucune identité publiée pour cet utilisateur');
  }
  return {
    userId: String(user._id),
    identityKey: user.identityKey,
    registrationId: user.registrationId,
  };
}

/** Réapprovisionne le stock de one-time prekeys. */
async function replenish(userId, oneTimePreKeys) {
  const user = await User.findById(userId);
  if (!user) throw httpError(404, 'USER_NOT_FOUND', 'Utilisateur introuvable');
  user.oneTimePreKeys = (user.oneTimePreKeys || []).concat(oneTimePreKeys || []);
  await user.save();
  return { oneTimePreKeyCount: user.oneTimePreKeys.length };
}

/** Nombre de one-time prekeys restantes. */
async function count(userId) {
  const user = await User.findById(userId).select('oneTimePreKeys');
  if (!user) throw httpError(404, 'USER_NOT_FOUND', 'Utilisateur introuvable');
  return { count: (user.oneTimePreKeys || []).length };
}

module.exports = { publishBundle, getBundle, getIdentity, replenish, count };
