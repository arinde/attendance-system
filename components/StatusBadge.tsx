import { cn } from '../lib/utils';
import type { AttendanceStatus } from '../types';

interface StatusBadgeProps {
  status: AttendanceStatus;
  className?: string;
}

const config: Record<AttendanceStatus, { label: string; className: string }> = {
  present: {
    label: 'PRESENT',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  late: {
    label: 'LATE',
    className: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  excused: {
    label: 'EXCUSED',
    className: 'bg-blue-50 text-blue-700 border border-blue-200',
  },
  absent: {
    label: 'ABSENT',
    className: 'bg-red-50 text-red-700 border border-red-200',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { label, className: badgeClass } = config[status];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide',
        badgeClass,
        className,
      )}
    >
      {label}
    </span>
  );
}
