import { NextResponse, type NextRequest } from 'next/server';

// Clears an invalid or expired session cookie. Server Components can't change
// cookies while rendering, so they redirect here instead.
export function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/login', request.url));
  response.cookies.delete('Authentication');
  return response;
}
