interface AcademyLoaderProps {
  label?: string;
}

export default function AcademyLoader({
  label = "በመጫን ላይ...",
}: AcademyLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-gradient-to-br from-cyan-50 via-white to-violet-50 px-6 text-center"
    >
      <span className="relative block h-14 w-14">
        <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-cyan-100 border-r-pink-500 border-t-violet-600" />
        <span className="absolute inset-2 rounded-full bg-gradient-to-br from-cyan-100 via-violet-100 to-pink-100" />
      </span>
      <span className="text-sm font-semibold text-slate-600">{label}</span>
      <span aria-hidden="true" className="flex gap-1.5">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-500"
            style={{ animationDelay: `${dot * 120}ms` }}
          />
        ))}
      </span>
    </div>
  );
}
