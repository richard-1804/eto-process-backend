// Histórico, lista de status e relatórios arquivados.
import * as historyModel from '../models/historyModel.js';
import * as statusModel from '../models/statusModel.js';
import * as reportModel from '../models/reportModel.js';
import { getState } from '../models/stateModel.js';
import { fail } from '../utils/httpError.js';
import { sendState } from './stateController.js';

// DELETE /history
export async function clearHistory(req, res) {
  try {
    await historyModel.clear();
    return await sendState(res);
  } catch (error) {
    return fail(res, error, 'Erro ao excluir o histórico.');
  }
}

// PUT /statuses
export async function replaceStatuses(req, res) {
  try {
    await statusModel.replaceAll(req.body.list);
    return await sendState(res);
  } catch (error) {
    return fail(res, error, 'Erro ao salvar a lista de status.');
  }
}

// POST /reports
export async function saveReport(req, res) {
  try {
    const report = await reportModel.save();
    return res.status(201).json({ report, state: await getState() });
  } catch (error) {
    return fail(res, error, 'Erro ao salvar o relatório.');
  }
}

// POST /reports/restore
export async function restoreReport(req, res) {
  try {
    const report = await reportModel.restore(req.body);
    return res.status(200).json({ report, state: await getState() });
  } catch (error) {
    return fail(res, error, 'Erro ao recuperar o relatório.');
  }
}

// GET /reports?data=AAAA-MM-DD
export async function listReports(req, res) {
  try {
    const data = String(req.query.data || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
      return res.status(400).json({ message: 'Informe a data no formato AAAA-MM-DD.' });
    }
    return res.status(200).json(await reportModel.listByDate(data));
  } catch (error) {
    return fail(res, error, 'Erro ao listar os relatórios.');
  }
}

// POST /reports/copy
export async function copyCards(req, res) {
  try {
    const resultado = await reportModel.copyFilled(req.body);
    return res.status(201).json({ ...resultado, state: await getState() });
  } catch (error) {
    return fail(res, error, 'Erro ao copiar os cards.');
  }
}
