import express from 'express';
import * as miscController from '../controllers/miscController.js';
import { validate } from '../middleware/validateMiddleware.js';
import { statusesSchema, restoreReportSchema, copyCardsSchema } from '../schemas/miscSchema.js';

export const historyRouter = express.Router();
historyRouter.delete('/', miscController.clearHistory);

export const statusRouter = express.Router();
statusRouter.put('/', validate(statusesSchema), miscController.replaceStatuses);

export const reportRouter = express.Router();
reportRouter.get('/', miscController.listReports);
reportRouter.post('/', miscController.saveReport);
reportRouter.post('/restore', validate(restoreReportSchema), miscController.restoreReport);
reportRouter.post('/copy', validate(copyCardsSchema), miscController.copyCards);
