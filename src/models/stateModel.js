// Monta o "estado completo" que o front consome (turno, áreas, cards, histórico e status)
// e concentra os serializadores que traduzem as colunas do banco para os nomes usados no front.
import prisma from '../../db.js';
import { SHIFT_ID, MAX_HISTORY } from '../utils/constants.js';

export function serializeShift(s) {
  return {
    data: s.data,
    turno: s.turno,
    turma: s.turma,
    semana: s.semana,
    ano: s.ano,
    inspVulc: s.insp_vulc,
    inspConst: s.insp_const,
    pass: s.passagem,
    obs: s.obs,
    auto: s.auto_shift,
  };
}

// Campos do card sem os anexos (usado também nos relatórios arquivados)
export function cardFields(c) {
  return {
    area: c.areas_slug_fk,
    status: c.status,
    cr: c.cr,
    cav: c.cav,
    med: c.med,
    turma: c.turma,
    sit: c.sit,
    acao: c.acao,
    resp: c.resp,
    crit: c.crit,
    data: c.data,
    turno: c.turno,
  };
}

export function serializeCard(c) {
  return {
    id: c.id_cards_pk,
    ...cardFields(c),
    created: c.created_at,
    anexos: (c.attachments || []).map((a) => ({
      id: a.id_attachments_pk,
      name: a.name,
      mime: a.mime,
      size: a.size,
    })),
  };
}

export async function getState() {
  const [shift, areas, cards, hist, statuses] = await Promise.all([
    prisma.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } }),
    prisma.areas.findMany({ orderBy: [{ position: 'asc' }, { id_areas_pk: 'asc' }] }),
    prisma.cards.findMany({
      orderBy: { id_cards_pk: 'asc' },
      include: {
        // não traz o conteúdo (bytes) dos anexos, só os metadados
        attachments: {
          select: { id_attachments_pk: true, name: true, mime: true, size: true },
          orderBy: { id_attachments_pk: 'asc' },
        },
      },
    }),
    prisma.history.findMany({ orderBy: { id_history_pk: 'desc' }, take: MAX_HISTORY }),
    prisma.statuses.findMany({ orderBy: [{ position: 'asc' }, { id_statuses_pk: 'asc' }] }),
  ]);

  return {
    turno: serializeShift(shift),
    areas: areas.map((a) => ({ id: a.slug, label: a.label })),
    cards: cards.map(serializeCard),
    hist: hist.map((h) => ({ id: h.id_history_pk, t: h.created_at, txt: h.txt })),
    statuses: statuses.map((s) => s.name),
  };
}
