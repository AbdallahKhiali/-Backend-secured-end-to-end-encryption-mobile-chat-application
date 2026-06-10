'use strict';

const contactService = require('../services/contact.service');

/** Contrôleurs Contacts : adaptateurs HTTP -> service. */

async function search(req, res, next) {
  try {
    const users = await contactService.searchUsers(req.user.id, req.query.q);
    res.json({ data: { users }, error: null });
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const contacts = await contactService.listContacts(req.user.id);
    res.json({ data: { contacts }, error: null });
  } catch (err) {
    next(err);
  }
}

async function add(req, res, next) {
  try {
    const contact = await contactService.addContact(req.user.id, req.body);
    res.status(201).json({ data: { contact }, error: null });
  } catch (err) {
    next(err);
  }
}

async function sync(req, res, next) {
  try {
    const result = await contactService.syncContacts(req.user.id, req.body.contacts);
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await contactService.removeContact(req.user.id, req.params.id);
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

module.exports = { search, list, add, sync, remove };
