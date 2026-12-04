import express from 'express';
import * as stateController from '../controllers/stateController.js';

const router = express.Router();

router.get('/', stateController.showState);

export default router;
