'use client';

import { Button } from '@/components/ui/button';

export default function ReservationsError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8">
      <p role="alert" className="text-destructive">
        Could not load your reservations.
      </p>
      <Button variant="outline" className="mt-4" onClick={() => retry()}>
        Try again
      </Button>
    </main>
  );
}
