'use client';

import { Button } from '@/components/ui/button';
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
import { getErrorMessage } from '@/lib/api';
import { AuthFormProps } from '@/lib/types';
import { CalendarCheck } from 'lucide-react';
import { useState, type SubmitEvent } from 'react';

export function AuthForm({
  title,
  description,
  submitLabel,
  pendingLabel,
  passwordHint,
  footer,
  onSubmit,
}: AuthFormProps) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    setPending(true);
    try {
      await onSubmit({
        email: String(form.get('email')),
        password: String(form.get('password')),
      });
    } catch (err) {
      setError(getErrorMessage(err));
      setPending(false);
    }
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-16">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="bg-primary text-primary-foreground flex size-11 items-center justify-center rounded-xl">
          <CalendarCheck className="size-6" aria-hidden="true" />
        </div>
        <div>
          <p className="text-3xl font-semibold tracking-tight">Reservo</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Book your stay and pay securely in seconds.
          </p>
        </div>
      </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={
                  passwordHint ? 'new-password' : 'current-password'
                }
                required
              />
              {passwordHint && (
                <p className="text-muted-foreground text-xs">{passwordHint}</p>
              )}
            </div>
            {error && (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            )}
          </CardContent>
          <CardFooter className="mt-6 flex flex-col gap-3">
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? pendingLabel : submitLabel}
            </Button>
            <p className="text-muted-foreground text-sm">{footer}</p>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
