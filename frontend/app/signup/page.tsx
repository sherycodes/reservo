'use client';

import { AuthForm } from '@/components/auth-form';
import { api } from '@/lib/api';
import type { Credentials } from '@/lib/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const router = useRouter();

  async function signup(credentials: Credentials) {
    await api.post('/users', credentials);
    await api.post('/auth/login', credentials);
    router.push('/reservations');
    router.refresh();
  }

  return (
    <AuthForm
      title="Create an account"
      description="Sign up to start booking."
      submitLabel="Sign up"
      pendingLabel="Creating account…"
      passwordHint="At least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol."
      onSubmit={signup}
      footer={
        <>
          Have an account?{' '}
          <Link href="/login" className="text-foreground underline">
            Log in
          </Link>
        </>
      }
    />
  );
}
