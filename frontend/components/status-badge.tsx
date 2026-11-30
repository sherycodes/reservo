import { Badge } from '@/components/ui/badge';
import type { ReservationStatus } from '@/lib/types';

const STATUS = {
  success: { label: 'Confirmed', variant: 'default' },
  pending: { label: 'Pending', variant: 'secondary' },
  failed: { label: 'Payment failed', variant: 'destructive' },
} as const satisfies Record<
  ReservationStatus,
  { label: string; variant: 'default' | 'secondary' | 'destructive' }
>;

export function StatusBadge({ status }: { status: ReservationStatus }) {
  const { label, variant } = STATUS[status];
  return <Badge variant={variant}>{label}</Badge>;
}
