// "Salvar relatório" e "recuperar relatório por data".
// Cada relatório é uma foto (snapshot) do turno, das abas, dos cards (com anexos) e do histórico.
import prisma from '../../db.js';
import { SHIFT_ID, DEFAULT_AREAS } from '../utils/constants.js';
import { HttpError } from '../utils/httpError.js';
import { serializeShift, cardFields } from './stateModel.js';
import { toRow } from './cardModel.js';

const OPCOES_TX = { timeout: 30000, maxWait: 10000 };
const chave = (r) => `${r.data}|${r.turno}|${r.turma}`;

async function montarSnapshot(tx) {
  const [shift, areas, cards, hist] = await Promise.all([
    tx.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } }),
    tx.areas.findMany({ orderBy: [{ position: 'asc' }, { id_areas_pk: 'asc' }] }),
    tx.cards.findMany({ orderBy: { id_cards_pk: 'asc' }, include: { attachments: true } }),
    tx.history.findMany({ orderBy: { id_history_pk: 'desc' } }),
  ]);
  return {
    turno: serializeShift(shift),
    areas: areas.map((a) => ({ id: a.slug, label: a.label })),
    cards: cards.map((c) => ({
      ...cardFields(c),
      anexos: c.attachments.map((a) => ({
        name: a.name,
        mime: a.mime,
        data: Buffer.from(a.content).toString('base64'),
      })),
    })),
    hist: hist.map((h) => ({ t: h.created_at, txt: h.txt })),
  };
}

function gravar(tx, shift, snapshot) {
  const where = { data_turno_turma: { data: shift.data, turno: shift.turno, turma: shift.turma } };
  return tx.archived_reports.upsert({
    where,
    create: { data: shift.data, turno: shift.turno, turma: shift.turma, snapshot },
    update: { snapshot, saved_at: new Date() },
  });
}

export async function save() {
  return prisma.$transaction(async (tx) => {
    const shift = await tx.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } });
    if (!shift.data) throw new HttpError(400, 'Defina a data do turno antes de salvar.');
    await gravar(tx, shift, await montarSnapshot(tx));
    return { data: shift.data, turno: shift.turno, turma: shift.turma };
  }, OPCOES_TX);
}

// Troca o estado atual pelo conteúdo do relatório arquivado
async function aplicarSnapshot(tx, snap) {
  const t = snap.turno || {};
  await tx.shifts.update({
    where: { id_shifts_pk: SHIFT_ID },
    data: {
      data: t.data ?? '',
      turno: t.turno ?? '1',
      turma: t.turma ?? 'A',
      semana: t.semana ?? '',
      ano: t.ano ?? '',
      insp_vulc: t.inspVulc ?? '',
      insp_const: t.inspConst ?? '',
      passagem: t.pass ?? '',
      obs: t.obs ?? '',
      auto_shift: t.auto !== false,
    },
  });

  await tx.cards.deleteMany(); // anexos saem junto (cascade)

  const areas = snap.areas?.length ? snap.areas : DEFAULT_AREAS.map((a) => ({ id: a.slug, label: a.label }));
  const slugs = areas.map((a) => a.id);
  const padrao = DEFAULT_AREAS.map((a) => a.slug);
  await tx.areas.deleteMany({ where: { slug: { notIn: [...new Set([...slugs, ...padrao])] } } });
  for (const [i, a] of areas.entries()) {
    await tx.areas.upsert({
      where: { slug: a.id },
      create: { slug: a.id, label: a.label, position: i },
      update: { label: a.label, position: i },
    });
  }

  for (const c of snap.cards || []) {
    await tx.cards.create({
      data: {
        ...toRow(c),
        areas_slug_fk: slugs.includes(c.area) ? c.area : 'vulcanizacao',
        attachments: {
          create: (c.anexos || []).map((a) => {
            const content = Buffer.from(a.data, 'base64');
            return { name: a.name, mime: a.mime || 'application/octet-stream', size: content.length, content };
          }),
        },
      },
    });
  }

  await tx.history.deleteMany();
  for (const h of [...(snap.hist || [])].reverse()) {
    await tx.history.create({ data: { txt: h.txt, created_at: new Date(h.t) } });
  }
}

export async function restore({ data, turno, turma }) {
  return prisma.$transaction(async (tx) => {
    const candidatos = await tx.archived_reports.findMany({ where: { data }, orderBy: { id_archived_reports_pk: 'asc' } });
    if (!candidatos.length) throw new HttpError(404, 'Nenhum relatório salvo para esta data.');

    // se houver filtro de turno/turma tenta casar com ele; senão (ou se não achar) pega o mais recente da data
    let alvo = null;
    if (turno || turma) {
      alvo = candidatos.find((r) => (!turno || r.turno === turno) && (!turma || r.turma === turma)) ?? null;
    }
    if (!alvo) alvo = [...candidatos].sort((a, b) => chave(b).localeCompare(chave(a)))[0];

    // antes de trocar, guarda o turno que estava aberto (se for outro e tiver cards)
    const atual = await tx.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } });
    const totalCards = await tx.cards.count();
    if (atual.data && chave(atual) !== chave(alvo) && totalCards) {
      await gravar(tx, atual, await montarSnapshot(tx));
    }

    await aplicarSnapshot(tx, alvo.snapshot);
    return { data: alvo.data, turno: alvo.turno, turma: alvo.turma };
  }, OPCOES_TX);
}

// Lista os relatórios salvos de uma data (sem carregar o conteúdo)
export async function listByDate(data) {
  const lista = await prisma.archived_reports.findMany({
    where: { data },
    orderBy: { id_archived_reports_pk: 'asc' },
    select: { data: true, turno: true, turma: true, saved_at: true },
  });
  return lista.map((r) => ({ data: r.data, turno: r.turno, turma: r.turma, savedAt: r.saved_at }));
}
