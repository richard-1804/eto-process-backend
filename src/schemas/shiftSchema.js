import { z } from 'zod';
import { dataIso, dataIsoObrigatoria, turnoEnum, turmaEnum, logOpcional } from './commonSchema.js';

// Edição manual do turno ("Editar turno / inspetores")
export const shiftSchema = z.object({
  data: dataIso,
  turno: turnoEnum,
  turma: turmaEnum,
  semana: z.string().max(3),
  ano: z.string().max(4),
  inspVulc: z.string().max(100),
  inspConst: z.string().max(100),
  pass: z.string().max(200),
  obs: z.string().max(2000),
  auto: z.boolean(),
  log: logOpcional,
});

// Virada automática de turno (calculada no navegador, no fuso do usuário)
export const advanceShiftSchema = z.object({
  data: dataIsoObrigatoria,
  turno: turnoEnum,
  semana: z.string().max(3),
  ano: z.string().max(4),
  force: z.boolean().optional(),
});
