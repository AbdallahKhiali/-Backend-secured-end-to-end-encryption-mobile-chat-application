'use strict';

const conversationService = require('../services/conversation.service');

/** Contrôleurs Conversations : adaptateurs HTTP -> service. */

async function list(req, res, next) {
  try {
    const conversations = await conversationService.listConversations(req.user.id);
    res.json({ data: { conversations }, error: null });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const conversation = await conversationService.getOrCreateDirect(
      req.user.id,
      req.body.userId
    );
    res.status(201).json({ data: { conversation }, error: null });
  } catch (err) {
    next(err);
  }
}

async function messages(req, res, next) {
  try {
    const result = await conversationService.getMessages(req.user.id, req.params.id, {
      cursor: req.query.cursor,
      limit: req.query.limit,
    });
    res.json({ data: result, error: null });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, messages };
