export function formatInt(value) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

export function formatFloat(value, precision = 2) {
  return Number(value || 0).toFixed(precision);
}

export function formatPct(value, precision = 2) {
  return `${Number(value || 0).toFixed(precision)}%`;
}
