import { getState } from '../models/stateModel.js';
import { fail } from '../utils/httpError.js';

export async function sendState(res, status = 200) {
  return res.status(status).json(await getState());
}

// GET /state: tudo que a tela precisa numa só chamada
export async function showState(req, res) {
  try {
    return await sendState(res);
  } catch (error) {
    return fail(res, error, 'Erro ao carregar o relatório.');
  }
}
