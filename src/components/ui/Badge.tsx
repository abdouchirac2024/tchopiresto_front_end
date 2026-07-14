import { cn } from '@/lib/utils';
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/utils';

interface BadgeProps {
  status: string;
  className?: string;
}

export function OrderBadge({ status, className }: BadgeProps) {
  return (
    <span className={cn('badge', ORDER_STATUS_COLORS[status] ?? 'badge-pending', className)}>
      {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
}

interface SimpleBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'green' | 'gold' | 'red' | 'gray';
}

const badgeVariants = {
  green: 'bg-tchop-100 text-tchop-700',
  gold:  'bg-gold-100 text-gold-700',
  red:   'bg-fire-100 text-fire-700',
  gray:  'bg-sand-200 text-sand-700',
};

export function Badge({ variant = 'gray', className, children, ...props }: SimpleBadgeProps) {
  return (
    <span className={cn('badge', badgeVariants[variant], className)} {...props}>
      {children}
    </span>
  );
}
