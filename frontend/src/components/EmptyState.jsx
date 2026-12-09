import { InboxIcon } from './Icons';

export default function EmptyState({
  icon: Icon = InboxIcon,
  title = 'Nothing here yet',
  message = 'Once there is data to show, it will appear in this space.',
  action,
  compact = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-200 bg-white text-center ${
        compact ? 'px-6 py-10' : 'px-6 py-16'
      }`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
        <Icon size={22} />
      </span>
      <h3 className="mt-4 text-base font-bold text-ink-900">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-ink-400">{message}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}