// Pedaços de validação reaproveitados pelos outros schemas.
import { z } from 'zod';

// Data no formato AAAA-MM-DD (ou vazio, como o front já trabalha)
export const dataIso = z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Data inválida (use AAAA-MM-DD)');
export const dataIsoObrigatoria = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (use AAAA-MM-DD)');

export const turnoEnum = z.enum(['1', '2', '3']);
export const turmaEnum = z.enum(['A', 'B', 'C', 'D']);

// Texto opcional que será gravado no histórico do turno
export const logOpcional = z.string().max(300).optional();

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('O ID deve ser um número inteiro positivo'),
});

export const slugParamSchema = z.object({
  slug: z.string().min(1).max(80),
});
