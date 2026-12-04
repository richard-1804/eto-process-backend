import * as cardModel from '../models/cardModel.js';
import * as attachmentModel from '../models/attachmentModel.js';
import { fail } from '../utils/httpError.js';
import { sendState } from './stateController.js';

// POST /cards
export async function createCard(req, res) {
  try {
    const { log, ...dados } = req.body;
    await cardModel.create(dados, log);
    return await sendState(res, 201);
  } catch (error) {
    return fail(res, error, 'Erro ao criar o card.');
  }
}

// PUT /cards/:id
export async function updateCard(req, res) {
  try {
    const { log, ...dados } = req.body;
    await cardModel.update(Number(req.params.id), dados, log);
    return await sendState(res);
  } catch (error) {
    return fail(res, error, 'Erro ao atualizar o card.');
  }
}

// DELETE /cards/:id
export async function deleteCard(req, res) {
  try {
    await cardModel.remove(Number(req.params.id));
    return await sendState(res);
  } catch (error) {
    return fail(res, error, 'Erro ao excluir o card.');
  }
}

// POST /cards/:id/duplicate
export async function duplicateCard(req, res) {
  try {
    await cardModel.duplicate(Number(req.params.id), req.body.log);
    return await sendState(res, 201);
  } catch (error) {
    return fail(res, error, 'Erro ao duplicar o card.');
  }
}

// POST /cards/reset
export async function resetCards(req, res) {
  try {
    await cardModel.resetBlank(req.body.log);
    return await sendState(res);
  } catch (error) {
    return fail(res, error, 'Erro ao restaurar os cards.');
  }
}

// PUT /general
export async function saveGeneral(req, res) {
  try {
    const { log, ...dados } = req.body;
    await cardModel.general(dados, log);
    return await sendState(res);
  } catch (error) {
    return fail(res, error, 'Erro ao salvar a edição geral.');
  }
}

// POST /cards/:id/attachments
export async function addAttachment(req, res) {
  try {
    await attachmentModel.add(Number(req.params.id), req.body);
    return await sendState(res, 201);
  } catch (error) {
    return fail(res, error, 'Erro ao anexar o arquivo.');
  }
}

// GET /attachments/:id (download)
export async function downloadAttachment(req, res) {
  try {
    const anexo = await attachmentModel.findById(Number(req.params.id));
    if (!anexo) return res.status(404).json({ message: 'Anexo não encontrado.' });
    res.setHeader('Content-Type', anexo.mime);
    res.setHeader('Content-Length', anexo.size);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename*=UTF-8''${encodeURIComponent(anexo.name)}`,
    );
    return res.status(200).send(Buffer.from(anexo.content));
  } catch (error) {
    return fail(res, error, 'Erro ao baixar o anexo.');
  }
}

// DELETE /attachments/:id
export async function deleteAttachment(req, res) {
  try {
    await attachmentModel.remove(Number(req.params.id));
    return await sendState(res);
  } catch (error) {
    return fail(res, error, 'Erro ao remover o anexo.');
  }
}
