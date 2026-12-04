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
