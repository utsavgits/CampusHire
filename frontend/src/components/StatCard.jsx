const tones = {
  brand: 'bg-brand-50 text-brand-600 ring-brand-100',
  success: 'bg-success-50 text-success-600 ring-success-200',
  warn: 'bg-warn-50 text-warn-600 ring-warn-200',
  danger: 'bg-danger-50 text-danger-600 ring-danger-200',
  ink: 'bg-ink-100 text-ink-600 ring-ink-200',
};

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'brand',
  progress,
  footer,
}) {
  return (
    <div className="card card-hover p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="kpi-label">{label}</p>
        {Icon ? (
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${
              tones[tone] || tones.brand
            }`}
          >
            <Icon size={18} />
          </span>
        ) : null}
      </div>

      <p className="mt-3 font-display text-3xl font-extrabold leading-none text-ink-950">
        {value}
      </p>

      {hint ? <p className="mt-2 text-[13px] text-ink-400">{hint}</p> : null}

      {typeof progress === 'number' ? (
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
          <div
            className="h-full rounded-full bg-brand-600 transition-all duration-500"
            style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
          />
        </div>
      ) : null}

      {footer ? (
        <div className="mt-4 border-t border-ink-100 pt-3 text-[13px] text-ink-500">
          {footer}
        </div>
      ) : null}
    </div>
  );
}