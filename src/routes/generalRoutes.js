import express from 'express';
import * as cardController from '../controllers/cardController.js';
import { validate } from '../middleware/validateMiddleware.js';
import { generalSchema } from '../schemas/cardSchema.js';

const router = express.Router();

// "Editar Geral": salva abas e cards de uma vez
router.put('/', validate(generalSchema), cardController.saveGeneral);

export default router;
