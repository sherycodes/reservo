import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const API_URL = process.env.API_URL ?? 'http://localhost/api';

export async function serverGet<T>(path: string): Promise<T> {
  const cookieStore = await cookies();
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Cookie: cookieStore.toString() },
    cache: 'no-store',
  });

  if (res.status === 401) redirect('/logout');
  if (!res.ok) throw new Error(`GET ${path} failed with ${res.status}`);

  return res.json() as Promise<T>;
}
