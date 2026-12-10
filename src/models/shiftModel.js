// Turno vigente (linha única) e a virada automática de turno.
import prisma from '../../db.js';
import { SHIFT_ID } from '../utils/constants.js';
import { brDate } from '../utils/format.js';
import { pushHistory } from './historyModel.js';
import { montarSnapshot, gravar } from './reportModel.js';

export async function update(dados, log) {
  await prisma.$transaction(async (tx) => {
    await tx.shifts.update({
      where: { id_shifts_pk: SHIFT_ID },
      data: {
        data: dados.data,
        turno: dados.turno,
        turma: dados.turma,
        semana: dados.semana,
        ano: dados.ano,
        insp_vulc: dados.inspVulc,
        insp_const: dados.inspConst,
        passagem: dados.pass,
        obs: dados.obs,
        auto_shift: dados.auto,
      },
    });
    // cards antigos sem turma passam a usar a turma do turno
    await tx.cards.updateMany({ where: { turma: '' }, data: { turma: dados.turma } });
    await pushHistory(tx, log);
  });
}

// Vários usuários com o site aberto tentam virar o turno ao mesmo tempo.
// O updateMany com a condição do turno antigo garante que só UM deles consegue (os outros recebem count 0).
export async function advance({ data, turno, semana, ano }, force = false) {
  return prisma.$transaction(
    async (tx) => {
      const atual = await tx.shifts.findUnique({ where: { id_shifts_pk: SHIFT_ID } });
      if (!atual.auto_shift && !force) return false;

      const mudou = atual.turno !== turno || atual.data !== data;
      if (!mudou && atual.auto_shift) return false;

      const r = await tx.shifts.updateMany({
        where: {
          id_shifts_pk: SHIFT_ID,
          turno: atual.turno,
          data: atual.data,
          auto_shift: atual.auto_shift,
        },
        data: { turno, data, semana, ano, auto_shift: true },
      });
      if (r.count === 0) return false; // outro usuário virou o turno antes

      if (atual.data) {
        if (mudou) {
          // trabalho continuativo: os cards continuam; o turno que acabou fica arquivado por data
          // (sem copiar os arquivos anexados, para poupar espaço no banco)
          await gravar(tx, atual, await montarSnapshot(tx, { anexos: false, shift: atual }));
          await pushHistory(
            tx,
            `Virada automática de turno (${brDate(atual.data)} ${atual.turno}º Turma ${atual.turma || '–'} → ${brDate(data)} ${turno}º). Turno anterior arquivado por data. Cards mantidos — trabalho continuativo.`,
          );
        }
      } else {
        // primeiro acesso: os cards iniciais ainda estão sem data
        await tx.cards.updateMany({ where: { data: '' }, data: { data, turno } });
      }
      return mudou;
    },
    { timeout: 30000, maxWait: 10000 },
  );
}
