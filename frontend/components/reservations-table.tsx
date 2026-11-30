import { StatusBadge } from '@/components/status-badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { countNights, formatDate, formatLocalDate } from '@/lib/reservations';
import type { ReservationsTableProps } from '@/lib/types';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';

export function ReservationsTable({
  reservations,
  page,
  totalPages,
}: ReservationsTableProps) {
  if (reservations.length === 0) {
    return (
      <div className="rounded-lg border p-8 text-center">
        <p className="font-medium">No reservations yet</p>
        <p className="text-muted-foreground mt-1 text-sm">
          Book your first stay to see it here.
        </p>
      </div>
    );
  }

  return (
    <Fragment>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Dates</TableHead>
              <TableHead>Nights</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Invoice</TableHead>
              <TableHead>Booked</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reservations.map((reservation) => (
              <TableRow key={reservation._id}>
                <TableCell>
                  {formatDate(reservation.startDate)} –{' '}
                  {formatDate(reservation.endDate)}
                </TableCell>
                <TableCell>
                  {countNights(reservation.startDate, reservation.endDate)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={reservation.status} />
                </TableCell>
                <TableCell className="text-muted-foreground font-mono text-xs">
                  {reservation.invoiceId ?? '—'}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatLocalDate(reservation.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-4 flex items-center justify-end gap-2 text-sm"
        >
          <PageLink page={page - 1} disabled={page <= 1}>
            Previous
          </PageLink>
          <span className="text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <PageLink page={page + 1} disabled={page >= totalPages}>
            Next
          </PageLink>
        </nav>
      )}
    </Fragment>
  );
}

function PageLink({
  page,
  disabled,
  children,
}: {
  page: number;
  disabled: boolean;
  children: ReactNode;
}) {
  const className = buttonVariants({ variant: 'outline', size: 'sm' });
  if (disabled) {
    return (
      <span aria-disabled="true" className={`${className} opacity-50`}>
        {children}
      </span>
    );
  }
  return (
    <Link href={`/reservations?page=${page}`} className={className}>
      {children}
    </Link>
  );
}
