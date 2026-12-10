// Abas / áreas do relatório. Qualquer área pode ser renomeada ou excluída, desde que reste pelo menos uma.
import prisma from '../../db.js';
import { HttpError } from '../utils/httpError.js';
import { slugify } from '../utils/format.js';
import { pushHistory } from './historyModel.js';

const ORDEM = [{ position: 'asc' }, { id_areas_pk: 'asc' }];

// As duas primeiras áreas alimentam os botões "Novo card" e o "Restaurar (2 + 2 em branco)"
export async function firstAreas(db = prisma, quantidade = 2) {
  return db.areas.findMany({ orderBy: ORDEM, take: quantidade });
}

export async function create(label) {
  const base = slugify(label);
  let slug = base;
  let n = 1;
  while (await prisma.areas.findUnique({ where: { slug } })) {
    slug = `${base}-${n++}`;
  }
  const ultima = await prisma.areas.aggregate({ _max: { position: true } });
  return prisma.areas.create({
    data: { slug, label, position: (ultima._max.position ?? -1) + 1 },
  });
}

export async function rename(slug, label) {
  return prisma.areas.update({ where: { slug }, data: { label } });
}

// Os cards da aba excluída vão para a primeira área que restar.
export async function remove(slug) {
  await prisma.$transaction(async (tx) => {
    const areas = await tx.areas.findMany({ orderBy: ORDEM });
    const alvo = areas.find((a) => a.slug === slug);
    if (!alvo) throw new HttpError(404, 'Aba não encontrada.');
    const resto = areas.find((a) => a.slug !== slug);
    if (!resto) throw new HttpError(400, 'Mantenha ao menos 1 área.');

    await tx.cards.updateMany({ where: { areas_slug_fk: slug }, data: { areas_slug_fk: resto.slug } });
    await tx.areas.delete({ where: { slug } });
    await pushHistory(tx, `Área excluída: ${alvo.label}.`);
  });
}
