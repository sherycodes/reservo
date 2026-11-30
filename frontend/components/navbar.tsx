'use client';

import { isAxiosError } from 'axios';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import type { User } from '@/lib/types';

export function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  const logout = useCallback(async () => {
    await api.post('/auth/logout').catch(() => undefined);
    router.push('/login');
    router.refresh();
  }, [router]);

  useEffect(() => {
    api
      .get<User>('/users/me')
      .then(({ data }) => setUser(data))
      .catch((error: unknown) => {
        if (isAxiosError(error) && error.response?.status === 401) {
          void logout();
        }
      });
  }, [logout]);

  return (
    <header className="border-b">
      <nav className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <Link href="/reservations" className="font-semibold">
          Reservo
        </Link>
        {user && (
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted-foreground hidden sm:inline">
              {user.email}
            </span>
            <Button variant="outline" size="sm" onClick={logout}>
              Log out
            </Button>
          </div>
        )}
      </nav>
    </header>
  );
}
