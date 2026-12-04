import express from 'express';
import * as cardController from '../controllers/cardController.js';
import { validate, validateParams } from '../middleware/validateMiddleware.js';
import { idParamSchema } from '../schemas/commonSchema.js';
import {
  createCardSchema,
  updateCardSchema,
  duplicateCardSchema,
  resetCardsSchema,
  attachmentSchema,
} from '../schemas/cardSchema.js';

const router = express.Router();

router.post('/', validate(createCardSchema), cardController.createCard);
router.post('/reset', validate(resetCardsSchema), cardController.resetCards);
router.put('/:id', validateParams(idParamSchema), validate(updateCardSchema), cardController.updateCard);
router.delete('/:id', validateParams(idParamSchema), cardController.deleteCard);
router.post('/:id/duplicate', validateParams(idParamSchema), validate(duplicateCardSchema), cardController.duplicateCard);
router.post('/:id/attachments', validateParams(idParamSchema), validate(attachmentSchema), cardController.addAttachment);

export default router;
