'use client';

import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import {
  bookingErrorMessage,
  countNights,
  formatDate,
  formatMoney,
  PRICE_PER_NIGHT_CENTS,
  todayIso,
} from '@/lib/reservations';
import type { CreateReservationInput, Reservation } from '@/lib/types';
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import Link from 'next/link';
import { useState, useSyncExternalStore, type SubmitEvent } from 'react';

const CARD_STYLE = {
  hidePostalCode: true,
  style: {
    base: {
      fontSize: '14px',
      color: '#0a0a0a',
      '::placeholder': { color: '#737373' },
    },
    invalid: { color: '#dc2626' },
  },
};

const noSubscribe = () => () => {};

export function BookingForm() {
  const stripe = useStripe();
  const elements = useElements();
  // Today's date only exists in the browser: during prerender it's empty, so the build
  // doesn't bake in a stale date. Stays the same while the page is open.
  const today = useSyncExternalStore(noSubscribe, todayIso, () => '');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [booked, setBooked] = useState<Reservation | null>(null);

  const nights = startDate && endDate ? countNights(startDate, endDate) : 0;
  const datesValid = nights > 0 && endDate > startDate;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const card = elements?.getElement(CardElement);
    if (!stripe || !card) return;

    setError('');
    setPending(true);
    try {
      const { error: stripeError, paymentMethod } =
        await stripe.createPaymentMethod({ type: 'card', card });
      if (stripeError) {
        setError(stripeError.message ?? 'Invalid card details');
        return;
      }

      const body: CreateReservationInput = {
        startDate,
        endDate,
        paymentMethodId: paymentMethod.id,
      };
      const { data } = await api.post<Reservation>('/reservations', body);
      setBooked(data);
    } catch (err) {
      setError(bookingErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  if (booked) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Booking confirmed</CardTitle>
          <CardDescription>A confirmation email is on its way.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm">
          <p>
            {formatDate(booked.startDate)} – {formatDate(booked.endDate)} (
            {nights} {nights === 1 ? 'night' : 'nights'})
          </p>
          <p>Paid {formatMoney(nights * PRICE_PER_NIGHT_CENTS)}</p>
          <p className="text-muted-foreground break-all">
            Invoice {booked.invoiceId}
          </p>
        </CardContent>
        <CardFooter className="gap-2">
          <Link href="/reservations" className={buttonVariants()}>
            View my reservations
          </Link>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New reservation</CardTitle>
        <CardDescription>
          {formatMoney(PRICE_PER_NIGHT_CENTS)} per night. You are charged when
          you book.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="startDate">Check-in</Label>
              <Input
                id="startDate"
                type="date"
                min={today}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="endDate">Check-out</Label>
              <Input
                id="endDate"
                type="date"
                min={startDate || today}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Card</Label>
            <div className="border-input rounded-lg border px-3 py-2.5">
              <CardElement options={CARD_STYLE} />
            </div>
            <p className="text-muted-foreground text-xs">
              Test card: 4242 4242 4242 4242, any future date, any CVC.
            </p>
          </div>

          {datesValid && (
            <p className="text-sm">
              {nights} {nights === 1 ? 'night' : 'nights'} ·{' '}
              <span className="font-medium">
                {formatMoney(nights * PRICE_PER_NIGHT_CENTS)}
              </span>
            </p>
          )}
          {startDate && endDate && !datesValid && (
            <p className="text-destructive text-sm">
              Check-out must be after check-in.
            </p>
          )}
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
        </CardContent>
        <CardFooter className="mt-6 flex gap-2">
          <Button type="submit" disabled={!stripe || !datesValid || pending}>
            {pending ? 'Booking…' : 'Book and pay'}
          </Button>
          <Link
            href="/reservations"
            className={buttonVariants({ variant: 'ghost' })}
          >
            Cancel
          </Link>
        </CardFooter>
      </form>
    </Card>
  );
}
