interface BrandLogoProps {
  name?: string;
  tagline?: string;
  compact?: boolean;
  dark?: boolean;
}

export function BrandLogo({
  name = 'MediCare Pharmacy',
  tagline,
  compact = false,
  dark = false,
}: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex shrink-0 items-center justify-center rounded-xl ${
          compact ? 'h-9 w-9' : 'h-10 w-10'
        } ${dark ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30' : 'bg-emerald-brand text-white shadow-sm'}`}
      >
        <svg
          width={compact ? 20 : 22}
          height={compact ? 20 : 22}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3.25C10.9 3.25 10 4.15 10 5.25V10H5.25C4.15 10 3.25 10.9 3.25 12C3.25 13.1 4.15 14 5.25 14H10V18.75C10 19.85 10.9 20.75 12 20.75C13.1 20.75 14 19.85 14 18.75V14H18.75C19.85 14 20.75 13.1 20.75 12C20.75 10.9 19.85 10 18.75 10H14V5.25C14 4.15 13.1 3.25 12 3.25Z"
            fill="currentColor"
          />
          <circle cx="12" cy="12" r="1.5" fill={dark ? '#022c22' : '#065f46'} opacity="0.28" />
        </svg>
      </div>
      <div className="min-w-0">
        <p
          className={`truncate font-display font-bold leading-tight tracking-tight ${
            compact ? 'text-[15px]' : 'text-[17px]'
          } ${dark ? 'text-white' : 'text-slate-900'}`}
        >
          {name}
        </p>
        {tagline && (
          <p
            className={`truncate text-[11px] font-medium ${
              dark ? 'text-emerald-200/80' : 'text-emerald-800/80'
            }`}
          >
            {tagline}
          </p>
        )}
      </div>
    </div>
  );
}
