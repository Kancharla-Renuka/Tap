import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'success' | 'warning' | 'danger';
  className?: string;
}

const variantStyles = {
  default: 'bg-card',
  success: 'bg-status-present-bg border-status-present/20',
  warning: 'bg-status-late-bg border-status-late/20',
  danger: 'bg-status-absent-bg border-status-absent/20',
};

const iconStyles = {
  default: 'bg-primary/10 text-primary',
  success: 'bg-status-present/10 text-status-present',
  warning: 'bg-status-late/10 text-status-late',
  danger: 'bg-status-absent/10 text-status-absent',
};

export function StatsCard({ title, value, subtitle, icon, trend, variant = 'default', className }: StatsCardProps) {
  return (
    <div className={cn(
      'rounded-xl border p-6 transition-all duration-200 hover:shadow-card-hover',
      variantStyles[variant],
      className
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
          {subtitle && (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          )}
          {trend && (
            <p className={cn(
              'mt-2 text-sm font-medium',
              trend.isPositive ? 'text-status-present' : 'text-status-absent'
            )}>
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}% from last month
            </p>
          )}
        </div>
        <div className={cn('rounded-lg p-3', iconStyles[variant])}>
          {icon}
        </div>
      </div>
    </div>
  );
}
