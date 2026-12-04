// Tabela cards do schema.prisma traduzida em zod.
// ATENÇÃO: sem .default() aqui. Em atualização parcial um default apagaria os campos que não foram enviados.
import { z } from 'zod';
import { dataIso, logOpcional } from './commonSchema.js';

const slugArea = z.string().min(1).max(80);

const camposOpcionais = {
  cr: z.string().max(100).optional(),
  cav: z.string().max(100).optional(),
  med: z.string().max(150).optional(),
  turma: z.string().max(1).optional(),
  sit: z.string().max(2000).optional(),
  acao: z.string().max(2000).optional(),
  resp: z.string().max(100).optional(),
  crit: z.string().max(200).optional(),
  data: dataIso.optional(),
  turno: z.string().max(1).optional(),
};

export const createCardSchema = z.object({
  area: slugArea,
  status: z.string().min(1).max(80),
  ...camposOpcionais,
  log: logOpcional,
});

export const updateCardSchema = z.object({
  area: slugArea.optional(),
  status: z.string().min(1).max(80).optional(),
  ...camposOpcionais,
  log: logOpcional,
});

export const duplicateCardSchema = z.object({ log: logOpcional });

// "Editar Geral": renomeia abas e salva/cria/exclui vários cards de uma vez
export const generalSchema = z.object({
  areas: z.array(z.object({ id: slugArea, label: z.string().trim().min(1).max(80) })).max(50),
  cards: z
    .array(
      z.object({
        id: z.number().int().positive().nullable().optional(), // null = card novo
        del: z.boolean().optional(),
        area: slugArea.optional(),
        status: z.string().min(1).max(80).optional(),
        ...camposOpcionais,
      }),
    )
    .max(1000),
  log: logOpcional,
});

export const resetCardsSchema = z.object({ log: logOpcional });

export const attachmentSchema = z.object({
  name: z.string().min(1).max(255),
  mime: z.string().max(120).optional(),
  // arquivo em base64 (~4 MB de arquivo = ~5,6 milhões de caracteres)
  data: z.string().min(1).max(5_600_000),
});
