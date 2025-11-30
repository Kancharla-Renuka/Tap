import { cn } from '@/lib/utils';
import { AttendanceStatus } from '@/types/attendance';

interface AttendanceStatusBadgeProps {
  status: AttendanceStatus;
  className?: string;
}

const statusConfig: Record<AttendanceStatus, { label: string; className: string }> = {
  present: {
    label: 'Present',
    className: 'status-present',
  },
  absent: {
    label: 'Absent',
    className: 'status-absent',
  },
  late: {
    label: 'Late',
    className: 'status-late',
  },
  'half-day': {
    label: 'Half Day',
    className: 'status-halfday',
  },
};

export function AttendanceStatusBadge({ status, className }: AttendanceStatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <span className={cn(
      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
      config.className,
      className
    )}>
      {config.label}
    </span>
  );
}
