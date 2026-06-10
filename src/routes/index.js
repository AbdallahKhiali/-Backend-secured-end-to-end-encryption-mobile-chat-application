'use strict';

const { Router } = require('express');

/**
 * Routeur racine de l'API (/api/v1).
 * Les sous-routeurs (auth, users, contacts, conversations, messages)
 * seront branchés ici au fil des phases.
 */
const router = Router();

router.use('/auth', require('./auth.routes'));
router.use('/contacts', require('./contact.routes'));
router.use('/conversations', require('./conversation.routes'));
router.use('/keys', require('./key.routes'));
router.use('/verifications', require('./verification.routes'));

router.get('/', (_req, res) => {
  res.json({ data: { name: 'secure-messaging-api', version: 'v1' }, error: null });
});

module.exports = router;
