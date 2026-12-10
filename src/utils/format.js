// Funções pequenas de formatação usadas nos models.
export function slugify(texto) {
  return (
    (texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'area-' + Date.now().toString(36)
  );
}

// "2026-12-02" -> "02/12/2026"
export function brDate(iso) {
  if (!iso) return '–';
  const p = iso.split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
}

// Semana ISO de uma data "AAAA-MM-DD"
export function weekFromIso(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  const dia = (t.getUTCDay() + 6) % 7;
  t.setUTCDate(t.getUTCDate() - dia + 3);
  const primeira = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
  const dp = (primeira.getUTCDay() + 6) % 7;
  primeira.setUTCDate(primeira.getUTCDate() - dp + 3);
  return 1 + Math.round((t - primeira) / (7 * 864e5));
}
