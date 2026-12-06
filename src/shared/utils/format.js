export function formatCurrency(value) {
  const num = Number(value || 0);
  return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatKhr(value) {
  const num = Math.round(Number(value || 0));
  return `${num.toLocaleString('en-US')} KHR`;
}

export function formatShortDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatGenderLabel(gender) {
  if (!gender) return 'Unisex';
  const upper = String(gender).toUpperCase();
  if (upper === 'MEN') return 'Men';
  if (upper === 'WOMEN') return 'Women';
  if (upper === 'KIDS') return 'Kids';
  return 'Unisex';
}
