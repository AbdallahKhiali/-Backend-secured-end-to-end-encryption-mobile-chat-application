'use strict';

const { Router } = require('express');

const keyController = require('../controllers/key.controller');
const { validate } = require('../middlewares/validate.middleware');
const { requireAuth } = require('../middlewares/auth.middleware');
const {
  publishBundleSchema,
  replenishSchema,
  userIdParamSchema,
} = require('../validators/key.validator');

const router = Router();

router.use(requireAuth);

// Publier son key bundle (identité + signed prekey + one-time prekeys).
router.post('/bundle', validate(publishBundleSchema), keyController.publishBundle);
// Réapprovisionner ses one-time prekeys.
router.post('/onetime', validate(replenishSchema), keyController.replenish);
// Compter ses one-time prekeys restantes.
router.get('/me/count', keyController.count);
// Récupérer le bundle d'un autre utilisateur (consomme une one-time prekey).
router.get('/:userId/bundle', validate(userIdParamSchema, 'params'), keyController.getBundle);
// Lire l'identity key d'un utilisateur (Safety Number, sans consommer d'OPK).
router.get('/:userId/identity', validate(userIdParamSchema, 'params'), keyController.getIdentity);

module.exports = router;
