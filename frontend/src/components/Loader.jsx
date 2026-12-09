export default function Loader({ text = 'Loading', full = false }) {
  return (
    <div
      className={`flex items-center justify-center ${
        full ? 'min-h-screen' : 'min-h-[280px]'
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <span className="relative flex h-10 w-10">
          <span className="absolute inset-0 rounded-full border-[3px] border-ink-200" />
          <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-brand-600" />
        </span>
        <p className="text-sm font-medium text-ink-400">{text}</p>
      </div>
    </div>
  );
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="card card-pad">
      <div className="skeleton h-4 w-1/3" />
      <div className="mt-5 space-y-3">
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className="skeleton h-3"
            style={{ width: `${95 - index * 12}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="card card-pad">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton mt-4 h-8 w-20" />
          <div className="skeleton mt-3 h-3 w-28" />
        </div>
      ))}
    </div>
  );
}