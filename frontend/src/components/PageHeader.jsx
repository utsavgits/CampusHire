export default function PageHeader({ eyebrow, title, subtitle, actions, meta }) {
  return (
    <div className="mb-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-600">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="truncate text-2xl font-extrabold sm:text-[28px]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1.5 max-w-2xl text-sm text-ink-400">{subtitle}</p>
          ) : null}
        </div>

        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
      </div>

      {meta ? <div className="mt-4 flex flex-wrap gap-2">{meta}</div> : null}
    </div>
  );
}