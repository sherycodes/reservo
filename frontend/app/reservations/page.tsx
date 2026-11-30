import { ReservationsTable } from '@/components/reservations-table';
import { buttonVariants } from '@/components/ui/button';
import { serverGet } from '@/lib/server-api';
import type { Paginated, Reservation } from '@/lib/types';
import Link from 'next/link';
import { Suspense } from 'react';

const PAGE_SIZE = 10;

export default function ReservationsPage({
  searchParams,
}: PageProps<'/reservations'>) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">My reservations</h1>
        <Link href="/reservations/new" className={buttonVariants()}>
          New reservation
        </Link>
      </div>

      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <ReservationsList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ReservationsList({
  searchParams,
}: Pick<PageProps<'/reservations'>, 'searchParams'>) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const { data, meta } = await serverGet<Paginated<Reservation>>(
    `/reservations?page=${page}&limit=${PAGE_SIZE}`,
  );

  return (
    <ReservationsTable
      reservations={data}
      page={page}
      totalPages={meta.totalPages}
    />
  );
}
