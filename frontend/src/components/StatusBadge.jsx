const map = {
  applied: ['bg-brand-50 text-brand-700 ring-brand-100', 'bg-brand-500'],
  shortlisted: ['bg-warn-50 text-warn-700 ring-warn-200', 'bg-warn-500'],
  selected: ['bg-success-50 text-success-700 ring-success-200', 'bg-success-500'],
  rejected: ['bg-danger-50 text-danger-700 ring-danger-200', 'bg-danger-500'],
  open: ['bg-success-50 text-success-700 ring-success-200', 'bg-success-500'],
  closed: ['bg-ink-100 text-ink-600 ring-ink-200', 'bg-ink-400'],
  approved: ['bg-success-50 text-success-700 ring-success-200', 'bg-success-500'],
  pending: ['bg-warn-50 text-warn-700 ring-warn-200', 'bg-warn-500'],
  placed: ['bg-success-50 text-success-700 ring-success-200', 'bg-success-500'],
  full_time: ['bg-ink-100 text-ink-700 ring-ink-200', 'bg-ink-500'],
  internship: ['bg-brand-50 text-brand-700 ring-brand-100', 'bg-brand-400'],
};

function label(value) {
  if (value === true) return 'Approved';
  if (value === false) return 'Pending';
  return String(value || '')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function StatusBadge({ value, size = 'md' }) {
  const key =
    typeof value === 'boolean'
      ? value
        ? 'approved'
        : 'pending'
      : String(value || '').toLowerCase();

  const [chip, dot] = map[key] || map.closed;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ring-1 ${chip} ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label(value)}
    </span>
  );
}