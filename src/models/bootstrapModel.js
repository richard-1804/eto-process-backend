// Cria os dados iniciais na primeira vez que a API sobe (idempotente: pode rodar sempre).
import prisma from '../../db.js';
import { SHIFT_ID, DEFAULT_AREAS, DEFAULT_STATUSES } from '../utils/constants.js';
import { firstAreas } from './areaModel.js';

export async function ensureSeed() {
  await prisma.$transaction(async (tx) => {
    const primeiraVez = !(await tx.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } }));
    if (primeiraVez) await tx.shifts.create({ data: { id_shifts_pk: SHIFT_ID } });

    // áreas padrão só entram se não existir nenhuma (assim uma área excluída não volta sozinha)
    if ((await tx.areas.count()) === 0) {
      await tx.areas.createMany({
        data: DEFAULT_AREAS.map((a, position) => ({ ...a, position })),
      });
    }

    if ((await tx.statuses.count()) === 0) {
      await tx.statuses.createMany({
        data: DEFAULT_STATUSES.map((name, position) => ({ name, position })),
      });
    }

    // primeira vez: já começa com 2 cards em branco em cada uma das duas primeiras áreas
    if (primeiraVez) {
      const [a1, a2 = a1] = await firstAreas(tx);
      await tx.cards.createMany({
        data: [
          { areas_slug_fk: a1.slug },
          { areas_slug_fk: a1.slug },
          { areas_slug_fk: a2.slug },
          { areas_slug_fk: a2.slug },
        ],
      });
    }
  });
}
