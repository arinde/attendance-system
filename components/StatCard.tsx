import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg?: string;
  badge?: string;
  badgeColor?: string;
  className?: string;
}

export function StatCard({
  label,
  value,
  icon,
  iconBg = 'bg-gray-100',
  badge,
  badgeColor = 'text-emerald-600',
  className,
}: StatCardProps) {
  return (
    <Card className={cn('relative overflow-hidden', className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className={cn('p-2 rounded-lg', iconBg)}>{icon}</div>
          {badge && <span className={cn('text-xs font-semibold', badgeColor)}>{badge}</span>}
        </div>
        <div className="mt-3">
          <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
            {label}
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
