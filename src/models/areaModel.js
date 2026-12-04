// Abas / áreas do relatório.
import prisma from '../../db.js';
import { DEFAULT_AREAS } from '../utils/constants.js';
import { HttpError } from '../utils/httpError.js';
import { slugify } from '../utils/format.js';

const PADRAO = DEFAULT_AREAS.map((a) => a.slug);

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

// Ao excluir uma aba, os cards dela vão para Vulcanização (mesmo comportamento do site original).
export async function remove(slug) {
  if (PADRAO.includes(slug)) {
    throw new HttpError(400, 'As abas padrão (Vulcanização e Construção) não podem ser excluídas.');
  }
  await prisma.$transaction(async (tx) => {
    await tx.cards.updateMany({ where: { areas_slug_fk: slug }, data: { areas_slug_fk: 'vulcanizacao' } });
    await tx.areas.delete({ where: { slug } });
  });
}
