import express from 'express';
import * as shiftController from '../controllers/shiftController.js';
import { validate } from '../middleware/validateMiddleware.js';
import { shiftSchema, advanceShiftSchema } from '../schemas/shiftSchema.js';

const router = express.Router();

router.put('/', validate(shiftSchema), shiftController.updateShift);
router.post('/advance', validate(advanceShiftSchema), shiftController.advanceShift);

export default router;
