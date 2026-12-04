import express from 'express';
import * as areaController from '../controllers/areaController.js';
import { validate, validateParams } from '../middleware/validateMiddleware.js';
import { areaSchema } from '../schemas/miscSchema.js';
import { slugParamSchema } from '../schemas/commonSchema.js';

const router = express.Router();

router.post('/', validate(areaSchema), areaController.createArea);
router.put('/:slug', validateParams(slugParamSchema), validate(areaSchema), areaController.renameArea);
router.delete('/:slug', validateParams(slugParamSchema), areaController.deleteArea);

export default router;
