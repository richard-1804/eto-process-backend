// Histórico do turno: registra ações e mantém só os últimos 100 itens.
import prisma from '../../db.js';
import { MAX_HISTORY } from '../utils/constants.js';

// "db" pode ser o prisma normal ou o "tx" de uma transação
export async function pushHistory(db, txt) {
  if (!txt) return;
  await db.history.create({ data: { txt } });
  const antigos = await db.history.findMany({
    orderBy: { id_history_pk: 'desc' },
    skip: MAX_HISTORY,
    select: { id_history_pk: true },
  });
  if (antigos.length) {
    await db.history.deleteMany({
      where: { id_history_pk: { in: antigos.map((h) => h.id_history_pk) } },
    });
  }
}

export async function clear() {
  await prisma.history.deleteMany();
}
