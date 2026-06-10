'use strict';

/**
 * Registre de présence en mémoire : userId -> Set(socketId).
 * Un utilisateur peut avoir plusieurs appareils/sockets.
 *
 * ⚠️ MVP mono-instance. Pour scaler horizontalement, remplacer ce module
 * par un store partagé (Redis) — l'interface (addSocket / removeSocket /
 * isOnline) reste identique.
 */
const online = new Map();

/** Enregistre un socket. Retourne true si c'est la 1re connexion du user. */
function addSocket(userId, socketId) {
  const key = String(userId);
  const wasOffline = !online.has(key);
  if (wasOffline) online.set(key, new Set());
  online.get(key).add(socketId);
  return wasOffline;
}

/** Retire un socket. Retourne true si le user n'a plus aucune connexion. */
function removeSocket(userId, socketId) {
  const key = String(userId);
  const set = online.get(key);
  if (!set) return false;
  set.delete(socketId);
  if (set.size === 0) {
    online.delete(key);
    return true;
  }
  return false;
}

function isOnline(userId) {
  return online.has(String(userId));
}

/** Filtre une liste d'ids pour ne garder que les utilisateurs en ligne. */
function filterOnline(userIds) {
  return userIds.map(String).filter((id) => online.has(id));
}

module.exports = { addSocket, removeSocket, isOnline, filterOnline };
