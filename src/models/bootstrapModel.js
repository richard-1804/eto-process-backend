// Cria os dados iniciais na primeira vez que a API sobe (idempotente: pode rodar sempre).
import prisma from '../../db.js';
import { SHIFT_ID, DEFAULT_AREAS, DEFAULT_STATUSES } from '../utils/constants.js';

export async function ensureSeed() {
  await prisma.$transaction(async (tx) => {
    const primeiraVez = !(await tx.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } }));
    if (primeiraVez) await tx.shifts.create({ data: { id_shifts_pk: SHIFT_ID } });

    for (const [position, a] of DEFAULT_AREAS.entries()) {
      await tx.areas.upsert({
        where: { slug: a.slug },
        create: { ...a, position },
        update: {},
      });
    }

    if ((await tx.statuses.count()) === 0) {
      await tx.statuses.createMany({
        data: DEFAULT_STATUSES.map((name, position) => ({ name, position })),
      });
    }

    // primeira vez: já começa com 2 cards em branco em cada área (a data é preenchida na primeira virada de turno)
    if (primeiraVez) {
      await tx.cards.createMany({
        data: [
          { areas_slug_fk: 'vulcanizacao' },
          { areas_slug_fk: 'vulcanizacao' },
          { areas_slug_fk: 'construcao' },
          { areas_slug_fk: 'construcao' },
        ],
      });
    }
  });
}
