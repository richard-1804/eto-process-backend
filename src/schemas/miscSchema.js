import { z } from 'zod';
import { dataIsoObrigatoria } from './commonSchema.js';

export const areaSchema = z.object({
  label: z.string().trim().min(1, 'Digite o nome da aba').max(80),
});

export const statusesSchema = z.object({
  list: z.array(z.string().trim().min(1).max(80)).min(1, 'A lista de status não pode ficar vazia').max(50),
});

export const restoreReportSchema = z.object({
  data: dataIsoObrigatoria,
  turno: z.string().max(1).optional(),
  turma: z.string().max(1).optional(),
});
