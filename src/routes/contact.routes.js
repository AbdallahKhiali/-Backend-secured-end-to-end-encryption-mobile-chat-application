'use strict';

const { Router } = require('express');

const contactController = require('../controllers/contact.controller');
const { validate } = require('../middlewares/validate.middleware');
const { requireAuth } = require('../middlewares/auth.middleware');
const {
  searchSchema,
  addContactSchema,
  contactIdParamSchema,
  syncSchema,
} = require('../validators/contact.validator');

const router = Router();

// Toutes les routes Contacts nécessitent une authentification.
router.use(requireAuth);

router.get('/search', validate(searchSchema, 'query'), contactController.search);
router.get('/', contactController.list);
router.post('/', validate(addContactSchema), contactController.add);
router.post('/sync', validate(syncSchema), contactController.sync);
router.delete('/:id', validate(contactIdParamSchema, 'params'), contactController.remove);

module.exports = router;
