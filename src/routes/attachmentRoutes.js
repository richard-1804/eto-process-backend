import express from 'express';
import * as cardController from '../controllers/cardController.js';
import { validateParams } from '../middleware/validateMiddleware.js';
import { idParamSchema } from '../schemas/commonSchema.js';

const router = express.Router();

router.get('/:id', validateParams(idParamSchema), cardController.downloadAttachment);
router.delete('/:id', validateParams(idParamSchema), cardController.deleteAttachment);

export default router;
