import * as areaModel from '../models/areaModel.js';
import { fail } from '../utils/httpError.js';
import { sendState } from './stateController.js';

// POST /areas
export async function createArea(req, res) {
  try {
    await areaModel.create(req.body.label);
    return await sendState(res, 201);
  } catch (error) {
    return fail(res, error, 'Erro ao criar a aba.');
  }
}

// PUT /areas/:slug
export async function renameArea(req, res) {
  try {
    await areaModel.rename(req.params.slug, req.body.label);
    return await sendState(res);
  } catch (error) {
    return fail(res, error, 'Erro ao renomear a aba.');
  }
}

// DELETE /areas/:slug
export async function deleteArea(req, res) {
  try {
    await areaModel.remove(req.params.slug);
    return await sendState(res);
  } catch (error) {
    return fail(res, error, 'Erro ao excluir a aba.');
  }
}
