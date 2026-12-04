// Valores fixos do projeto (turno vigente, áreas padrão, lista de status inicial).
export const SHIFT_ID = 1; // o turno vigente é uma linha única
export const MAX_HISTORY = 100; // o histórico guarda só os últimos 100 registros

export const DEFAULT_AREAS = [
  { slug: 'vulcanizacao', label: 'Vulcanização' },
  { slug: 'construcao', label: 'Construção' },
];

export const DEFAULT_STATUSES = [
  'Em andamento',
  'Setup concluído',
  'Aguardando TSL',
  'Aguardando Ordem',
  'Aguardando materiais',
  'Aguardando construção',
  'Bloqueado',
  'Parcialmente finalizado',
  'Finalizado',
  'Finalizada',
];

export const MAX_ATTACHMENTS_PER_CARD = 20;
export const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024; // 4 MB por arquivo
