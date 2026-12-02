export function restore(key, fallback, select = () => true) {
  try {
    const value = JSON.parse(localStorage.getItem('haven-key:' + key));
    return select(value) ? value : fallback;
  } catch { return fallback; }
}
export function persist(key, value) {
  try { localStorage.setItem('haven-key:' + key, JSON.stringify(value)); return true; }
  catch { return false; }
}
export function median(numbers) {
  const sorted = [...numbers].sort((a, b) => a - b);
  if (!sorted.length) return null;
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
}
export function estimatedPayment(price, downPercent, apr, years) {
  if (![price, downPercent, apr, years].every(Number.isFinite)
    || price <= 0 || downPercent < 0 || downPercent > 100 || apr < 0 || apr > 25
    || years < 1 || years > 40) return null;
  const principal = price * (1 - downPercent / 100), n = years * 12, r = apr / 1200;
  return r === 0 ? principal / n : principal * r / -Math.expm1(-n * Math.log1p(r));
}
export function localDate(date = new Date()) {
  const p = number => String(number).padStart(2, '0');
  return date.getFullYear() + '-' + p(date.getMonth() + 1) + '-' + p(date.getDate());
}
export function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T12:00:00');
  return Number.isFinite(date.getTime()) && localDate(date) === value;
}
export function dateLabel(value) {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(value + 'T12:00:00'));
}

export function makeViewingCalendar(entries, now = new Date()) {
  const enc = value => String(value).replace(/\\/g, '\\\\').replace(/[\r\n]+/g, '\\n').replace(/[,;]/g, '\\$&');
  const stamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dyvona//Haven & Key Demo//EN','CALSCALE:GREGORIAN'];
  for (const v of entries) {
    const day = v.date.replace(/-/g, ''), slotId = v.slot.toLowerCase().replace(/[^a-z]/g, '');
    lines.push('BEGIN:VEVENT','UID:' + v.id + '-' + day + '-' + slotId + '@haven-key.example',
      'DTSTAMP:' + stamp,'DTSTART;VALUE=DATE:' + day,'STATUS:TENTATIVE','TRANSP:TRANSPARENT',
      'SUMMARY:' + enc('Tentative: ' + v.name),'DESCRIPTION:' + enc(v.slot + ' / Demo: no appointment made.'),'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
