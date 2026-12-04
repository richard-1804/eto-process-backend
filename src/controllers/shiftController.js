import * as shiftModel from '../models/shiftModel.js';
import { getState } from '../models/stateModel.js';
import { fail } from '../utils/httpError.js';
import { sendState } from './stateController.js';

// PUT /shift
export async function updateShift(req, res) {
  try {
    const { log, ...dados } = req.body;
    await shiftModel.update(dados, log);
    return await sendState(res);
  } catch (error) {
    return fail(res, error, 'Erro ao salvar o turno.');
  }
}

// POST /shift/advance
export async function advanceShift(req, res) {
  try {
    const { force, ...dados } = req.body;
    const changed = await shiftModel.advance(dados, Boolean(force));
    return res.status(200).json({ changed, state: await getState() });
  } catch (error) {
    return fail(res, error, 'Erro ao virar o turno.');
  }
}
