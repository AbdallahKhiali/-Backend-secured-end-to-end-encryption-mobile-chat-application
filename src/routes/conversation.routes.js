'use strict';

const { Router } = require('express');

const conversationController = require('../controllers/conversation.controller');
const { validate } = require('../middlewares/validate.middleware');
const { requireAuth } = require('../middlewares/auth.middleware');
const {
  createConversationSchema,
  conversationIdParamSchema,
  messagesQuerySchema,
} = require('../validators/conversation.validator');

const router = Router();

router.use(requireAuth);

router.get('/', conversationController.list);
router.post('/', validate(createConversationSchema), conversationController.create);
router.get(
  '/:id/messages',
  validate(conversationIdParamSchema, 'params'),
  validate(messagesQuerySchema, 'query'),
  conversationController.messages
);

module.exports = router;
