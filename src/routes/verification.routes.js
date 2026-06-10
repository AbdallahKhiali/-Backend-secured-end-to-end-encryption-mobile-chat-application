'use strict';

const { Router } = require('express');

const controller = require('../controllers/verification.controller');
const { validate } = require('../middlewares/validate.middleware');
const { requireAuth } = require('../middlewares/auth.middleware');
const { userIdParamSchema, setVerifiedSchema } = require('../validators/verification.validator');

const router = Router();

router.use(requireAuth);

router.get('/:userId', validate(userIdParamSchema, 'params'), controller.getStatus);
router.post(
  '/:userId',
  validate(userIdParamSchema, 'params'),
  validate(setVerifiedSchema),
  controller.setVerified
);
router.delete('/:userId', validate(userIdParamSchema, 'params'), controller.setUnverified);

module.exports = router;
