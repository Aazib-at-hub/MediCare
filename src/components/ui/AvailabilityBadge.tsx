import type { AvailabilityStatus } from '../../types/pharmacy';

interface AvailabilityBadgeProps {
  status: AvailabilityStatus;
  compact?: boolean;
}

export function AvailabilityBadge({ status, compact = false }: AvailabilityBadgeProps) {
  const styles =
    status === 'In Stock'
      ? 'bg-emerald-50 text-emerald-800 ring-emerald-200/80'
      : status === 'Limited Stock'
      ? 'bg-amber-50 text-amber-800 ring-amber-200/90'
      : 'bg-rose-50 text-rose-700 ring-rose-200/90';

  const dotColor =
    status === 'In Stock'
      ? 'bg-emerald-600'
      : status === 'Limited Stock'
      ? 'bg-amber-500'
      : 'bg-rose-500';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${styles}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} aria-hidden="true" />
      {status}
    </span>
  );
}
