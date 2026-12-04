// Anexos dos cards (fotos e documentos). O arquivo fica no banco (coluna BYTEA).
import prisma from '../../db.js';
import { HttpError } from '../utils/httpError.js';
import { MAX_ATTACHMENTS_PER_CARD, MAX_ATTACHMENT_BYTES } from '../utils/constants.js';

export async function add(cardId, { name, mime, data }) {
  const card = await prisma.cards.findUnique({ where: { id_cards_pk: cardId }, select: { id_cards_pk: true } });
  if (!card) throw new HttpError(404, 'Card não encontrado.');

  const total = await prisma.attachments.count({ where: { cards_id_fk: cardId } });
  if (total >= MAX_ATTACHMENTS_PER_CARD) {
    throw new HttpError(400, `Limite de ${MAX_ATTACHMENTS_PER_CARD} anexos por card.`);
  }

  const content = Buffer.from(data, 'base64');
  if (!content.length) throw new HttpError(400, 'Arquivo vazio ou inválido.');
  if (content.length > MAX_ATTACHMENT_BYTES) {
    throw new HttpError(413, 'Arquivo maior que 4 MB.');
  }

  return prisma.attachments.create({
    data: {
      cards_id_fk: cardId,
      name,
      mime: mime || 'application/octet-stream',
      size: content.length,
      content,
    },
    select: { id_attachments_pk: true },
  });
}

export async function findById(id) {
  return prisma.attachments.findUnique({ where: { id_attachments_pk: id } });
}

export async function remove(id) {
  await prisma.attachments.delete({ where: { id_attachments_pk: id } });
}
