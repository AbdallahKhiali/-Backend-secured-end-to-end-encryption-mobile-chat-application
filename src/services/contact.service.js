'use strict';

const User = require('../models/User');
const Contact = require('../models/Contact');
const { httpError } = require('../utils/httpError');

const POPULATE_FIELDS = 'username displayName avatarUrl phoneNumber';

/** Échappe les caractères spéciaux d'une regex (recherche sûre). */
function escapeRegex(input) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Recherche d'utilisateurs (par username, email ou displayName).
 * Exclut l'utilisateur courant et signale ceux déjà en contact.
 */
async function searchUsers(currentUserId, q) {
  const regex = new RegExp(escapeRegex(q), 'i');

  const users = await User.find({
    _id: { $ne: currentUserId },
    $or: [{ username: regex }, { email: regex }, { displayName: regex }],
  }).limit(20);

  const existing = await Contact.find({ owner: currentUserId }).select('contactUser');
  const contactIds = new Set(existing.map((c) => String(c.contactUser)));

  return users.map((u) => ({
    ...u.toJSON(),
    isContact: contactIds.has(String(u.id)),
  }));
}

/** Liste les contacts de l'utilisateur (le plus récent en premier). */
async function listContacts(ownerId) {
  const contacts = await Contact.find({ owner: ownerId })
    .populate('contactUser', POPULATE_FIELDS)
    .sort({ createdAt: -1 });

  return contacts.map((c) => c.toJSON());
}

/** Ajoute un utilisateur au carnet de contacts. */
async function addContact(ownerId, { contactUserId, alias }) {
  if (String(contactUserId) === String(ownerId)) {
    throw httpError(400, 'CANNOT_ADD_SELF', 'Impossible de s\'ajouter soi-même');
  }

  const target = await User.findById(contactUserId);
  if (!target) {
    throw httpError(404, 'USER_NOT_FOUND', 'Utilisateur introuvable');
  }

  const exists = await Contact.findOne({ owner: ownerId, contactUser: contactUserId });
  if (exists) {
    throw httpError(409, 'ALREADY_CONTACT', 'Ce contact existe déjà');
  }

  const contact = await Contact.create({
    owner: ownerId,
    contactUser: contactUserId,
    alias: alias || null,
  });
  await contact.populate('contactUser', POPULATE_FIELDS);

  return contact.toJSON();
}

/**
 * Synchronise le carnet : reçoit des hashes (SHA-256 des numéros normalisés)
 * + un nom local, retrouve les utilisateurs correspondants et les AJOUTE
 * automatiquement aux contacts. Renvoie les contacts qui utilisent l'app.
 */
async function syncContacts(ownerId, entries) {
  const list = Array.isArray(entries) ? entries : [];
  const nameByHash = {};
  const hashes = [];
  for (const e of list) {
    if (e && e.hash) {
      hashes.push(e.hash);
      if (e.name) nameByHash[e.hash] = e.name;
    }
  }
  if (hashes.length === 0) return { added: 0, matched: [] };

  const users = await User.find({
    phoneHash: { $in: hashes },
    _id: { $ne: ownerId },
  }).select('phoneHash');

  let added = 0;
  for (const u of users) {
    const alias = nameByHash[u.phoneHash] || null;
    const before = await Contact.findOneAndUpdate(
      { owner: ownerId, contactUser: u._id },
      { $setOnInsert: { owner: ownerId, contactUser: u._id, alias, status: 'accepted' } },
      { upsert: true, new: false }
    );
    if (!before) added += 1; // document inséré (nouveau contact)
  }

  const matched = await Contact.find({
    owner: ownerId,
    contactUser: { $in: users.map((u) => u._id) },
  })
    .populate('contactUser', POPULATE_FIELDS)
    .sort({ createdAt: -1 });

  return { added, matched: matched.map((c) => c.toJSON()) };
}

/** Supprime un contact (vérifie l'appartenance à l'utilisateur courant). */
async function removeContact(ownerId, contactId) {
  const deleted = await Contact.findOneAndDelete({ _id: contactId, owner: ownerId });
  if (!deleted) {
    throw httpError(404, 'CONTACT_NOT_FOUND', 'Contact introuvable');
  }
  return { id: contactId };
}

module.exports = { searchUsers, listContacts, addContact, removeContact, syncContacts };
