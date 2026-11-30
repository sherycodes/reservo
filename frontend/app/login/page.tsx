'use client';

import { AuthForm } from '@/components/auth-form';
import { api } from '@/lib/api';
import type { Credentials } from '@/lib/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  async function login(credentials: Credentials) {
    await api.post('/auth/login', credentials);
    router.push('/reservations');
    router.refresh();
  }

  return (
    <AuthForm
      title="Log in"
      description="Welcome back to Reservo."
      submitLabel="Log in"
      pendingLabel="Logging in…"
      onSubmit={login}
      footer={
        <>
          No account?{' '}
          <Link href="/signup" className="text-foreground underline">
            Sign up
          </Link>
        </>
      }
    />
  );
}
