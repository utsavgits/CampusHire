export function formatDate(value, withTime = false) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}

export function timeAgo(value) {
  if (!value) return '';
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(value);
}

export function daysLeft(deadline) {
  if (!deadline) return null;
  const end = new Date(`${String(deadline).slice(0, 10)}T23:59:59`);
  return Math.ceil((end.getTime() - Date.now()) / 86400000);
}

export function formatPackage(value, type) {
  const num = Number(value);
  if (Number.isNaN(num)) return '—';
  if (type === 'internship') {
    return `₹${Math.round((num * 100000) / 12).toLocaleString('en-IN')}/mo`;
  }
  return `₹${num.toFixed(2)} LPA`;
}

export function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function titleCase(value = '') {
  return String(value)
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}