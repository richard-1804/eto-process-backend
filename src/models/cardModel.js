// Lógica de banco dos cards (criar, editar, excluir, duplicar, restaurar em branco e "Editar Geral").
import prisma from '../../db.js';
import { SHIFT_ID } from '../utils/constants.js';
import { pushHistory } from './historyModel.js';
import { firstAreas } from './areaModel.js';

const CAMPOS = ['status', 'cr', 'cav', 'med', 'turma', 'sit', 'acao', 'resp', 'crit', 'data', 'turno'];

// traduz o objeto do front para as colunas do banco (area -> areas_slug_fk)
export function toRow(d) {
  const row = {};
  if (d.area !== undefined) row.areas_slug_fk = d.area;
  for (const k of CAMPOS) if (d[k] !== undefined) row[k] = d[k];
  return row;
}

export async function create(dados, log) {
  await prisma.$transaction(async (tx) => {
    const shift = await tx.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } });
    await tx.cards.create({
      data: { data: shift.data, turno: shift.turno, ...toRow(dados) },
    });
    await pushHistory(tx, log);
  });
}

export async function update(id, dados, log) {
  await prisma.$transaction(async (tx) => {
    await tx.cards.update({ where: { id_cards_pk: id }, data: toRow(dados) });
    await pushHistory(tx, log);
  });
}

export async function remove(id) {
  await prisma.cards.delete({ where: { id_cards_pk: id } });
}

export async function duplicate(id, log) {
  await prisma.$transaction(
    async (tx) => {
      const original = await tx.cards.findUnique({
        where: { id_cards_pk: id },
        include: { attachments: true },
      });
      if (!original) {
        const erro = new Error('not found');
        erro.code = 'P2025';
        throw erro;
      }
      await tx.cards.create({
        data: {
          ...toRow({
            area: original.areas_slug_fk,
            status: original.status,
            cr: original.cr,
            cav: original.cav,
            med: original.med,
            turma: original.turma,
            sit: original.sit,
            acao: original.acao,
            resp: original.resp,
            crit: original.crit,
            data: original.data,
            turno: original.turno,
          }),
          attachments: {
            create: original.attachments.map((a) => ({
              name: a.name,
              mime: a.mime,
              size: a.size,
              content: a.content,
            })),
          },
        },
      });
      await pushHistory(tx, log);
    },
    { timeout: 30000 },
  );
}

// "Restaurar (2 + 2 em branco)": apaga todos os cards e cria 2 em branco por área padrão
export async function resetBlank(log) {
  await prisma.$transaction(async (tx) => {
    const shift = await tx.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } });
    await tx.cards.deleteMany();
    const base = { turma: shift.turma || 'A', data: shift.data, turno: shift.turno };
    const [a1, a2 = a1] = await firstAreas(tx);
    await tx.cards.createMany({
      data: [
        { areas_slug_fk: a1.slug, ...base },
        { areas_slug_fk: a1.slug, ...base },
        { areas_slug_fk: a2.slug, ...base },
        { areas_slug_fk: a2.slug, ...base },
      ],
    });
    await pushHistory(tx, log);
  });
}

// "Editar Geral": renomeia abas e cria/atualiza/exclui vários cards numa única transação
export async function general({ areas, cards }, log) {
  await prisma.$transaction(
    async (tx) => {
      for (const a of areas) {
        await tx.areas.updateMany({ where: { slug: a.id }, data: { label: a.label } });
      }
      const shift = await tx.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } });
      const [primeira] = await firstAreas(tx, 1);
      for (const c of cards) {
        if (c.del) {
          if (c.id) await tx.cards.deleteMany({ where: { id_cards_pk: c.id } });
          continue;
        }
        const row = toRow(c);
        if (c.id) {
          await tx.cards.updateMany({ where: { id_cards_pk: c.id }, data: row });
        } else {
          await tx.cards.create({
            data: { areas_slug_fk: primeira.slug, data: shift.data, turno: shift.turno, ...row },
          });
        }
      }
      await pushHistory(tx, log);
    },
    { timeout: 30000 },
  );
}
