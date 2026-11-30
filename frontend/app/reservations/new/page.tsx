'use client';

import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { BookingForm } from '@/components/booking-form';

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

export default function NewReservationPage() {
  return (
    <main className="mx-auto w-full max-w-lg px-4 py-8">
      {stripePromise ? (
        <Elements stripe={stripePromise}>
          <BookingForm />
        </Elements>
      ) : (
        <p className="text-destructive text-sm">
          NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not set in frontend/.env.local.
        </p>
      )}
    </main>
  );
}
