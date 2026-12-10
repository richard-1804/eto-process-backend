// Relatórios arquivados: "Salvar relatório", abrir por data, arquivar na virada de turno e "Copiar p/ data".
// Cada relatório é uma foto (snapshot) do turno, das abas, dos cards e do histórico.
import prisma from '../../db.js';
import { SHIFT_ID, DEFAULT_AREAS } from '../utils/constants.js';
import { HttpError } from '../utils/httpError.js';
import { brDate, weekFromIso } from '../utils/format.js';
import { serializeShift, cardFields } from './stateModel.js';
import { toRow } from './cardModel.js';

const OPCOES_TX = { timeout: 30000, maxWait: 10000 };
const ORDEM_AREAS = [{ position: 'asc' }, { id_areas_pk: 'asc' }];
const chave = (r) => `${r.data}|${r.turno}|${r.turma}`;

const paraBase64 = (anexos) =>
  anexos.map((a) => ({ name: a.name, mime: a.mime, data: Buffer.from(a.content).toString('base64') }));

// anexos: false = não copia os arquivos (usado no arquivamento automático, para poupar espaço no banco)
// shift: permite montar a foto com o turno "antigo" mesmo depois de ele já ter sido atualizado
export async function montarSnapshot(tx, { anexos = true, shift } = {}) {
  const [turnoAtual, areas, cards, hist] = await Promise.all([
    shift ?? tx.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } }),
    tx.areas.findMany({ orderBy: ORDEM_AREAS }),
    tx.cards.findMany({
      orderBy: { id_cards_pk: 'asc' },
      ...(anexos ? { include: { attachments: true } } : {}),
    }),
    tx.history.findMany({ orderBy: { id_history_pk: 'desc' } }),
  ]);
  return {
    turno: serializeShift(turnoAtual),
    areas: areas.map((a) => ({ id: a.slug, label: a.label })),
    cards: cards.map((c) => ({
      ...cardFields(c),
      anexos: anexos ? paraBase64(c.attachments) : [],
    })),
    hist: hist.map((h) => ({ t: h.created_at, txt: h.txt })),
  };
}

export function gravar(tx, shift, snapshot) {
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

// Troca o estado atual pelo conteúdo de um relatório arquivado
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

  // áreas do relatório (sem áreas no relatório = mantém as atuais; sem nenhuma = cria as padrão)
  const doRelatorio = snap.areas?.length ? snap.areas : [];
  if (doRelatorio.length) {
    await tx.areas.deleteMany({ where: { slug: { notIn: doRelatorio.map((a) => a.id) } } });
    for (const [i, a] of doRelatorio.entries()) {
      await tx.areas.upsert({
        where: { slug: a.id },
        create: { slug: a.id, label: a.label, position: i },
        update: { label: a.label, position: i },
      });
    }
  } else if ((await tx.areas.count()) === 0) {
    await tx.areas.createMany({ data: DEFAULT_AREAS.map((a, position) => ({ ...a, position })) });
  }
  const slugs = (await tx.areas.findMany({ orderBy: ORDEM_AREAS })).map((a) => a.slug);

  for (const c of snap.cards || []) {
    await tx.cards.create({
      data: {
        ...toRow(c),
        areas_slug_fk: slugs.includes(c.area) ? c.area : slugs[0],
        attachments: {
          create: (c.anexos || [])
            .filter((a) => a.data) // relatórios arquivados automaticamente não guardam os arquivos
            .map((a) => {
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

// "Copiar p/ data": copia os cards preenchidos (CR, cavidade ou medida) para o relatório de outra data/turno/turma.
// Se o destino já existir, os cards são acrescentados; se não, ele é criado. Opcionalmente abre o destino.
export async function copyFilled({ data, turno, turma, open }) {
  return prisma.$transaction(async (tx) => {
    const atual = await tx.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } });
    if (chave({ data, turno, turma }) === chave(atual)) {
      throw new HttpError(400, 'O destino é o próprio turno atual. Escolha outra data, turno ou turma.');
    }

    const cards = await tx.cards.findMany({
      orderBy: { id_cards_pk: 'asc' },
      include: { attachments: true },
    });
    const preenchidos = cards.filter((c) => [c.cr, c.cav, c.med].some((v) => v && v.trim()));
    if (!preenchidos.length) throw new HttpError(400, 'Nenhum card preenchido para copiar.');

    const copias = preenchidos.map((c) => ({
      ...cardFields(c),
      data,
      turno,
      turma,
      anexos: paraBase64(c.attachments),
    }));

    const existente = await tx.archived_reports.findUnique({
      where: { data_turno_turma: { data, turno, turma } },
    });

    let alvo;
    if (existente) {
      const snap = existente.snapshot;
      snap.cards = [...(snap.cards || []), ...copias];
      alvo = await tx.archived_reports.update({
        where: { id_archived_reports_pk: existente.id_archived_reports_pk },
        data: { snapshot: snap, saved_at: new Date() },
      });
    } else {
      const areas = await tx.areas.findMany({ orderBy: ORDEM_AREAS });
      const snap = {
        turno: { ...serializeShift(atual), data, turno, turma, semana: String(weekFromIso(data)), ano: data.slice(0, 4) },
        areas: areas.map((a) => ({ id: a.slug, label: a.label })),
        cards: copias,
        hist: [
          {
            t: new Date().toISOString(),
            txt: `Recebidos ${copias.length} card(s) copiados de ${brDate(atual.data)} ${atual.turno}º Turma ${atual.turma}`,
          },
        ],
      };
      alvo = await tx.archived_reports.create({ data: { data, turno, turma, snapshot: snap } });
    }

    if (open) {
      // guarda o turno atual antes de trocar
      if (atual.data) await gravar(tx, atual, await montarSnapshot(tx));
      await aplicarSnapshot(tx, alvo.snapshot);
    }
    return { report: { data, turno, turma }, copied: copias.length, opened: Boolean(open) };
  }, OPCOES_TX);
}
