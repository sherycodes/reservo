import { NextResponse, type NextRequest } from 'next/server';

const AUTH_PAGES = ['/login', '/signup'];

export function proxy(request: NextRequest) {
  const loggedIn = request.cookies.has('Authentication');
  const onAuthPage = AUTH_PAGES.includes(request.nextUrl.pathname);

  if (!loggedIn && !onAuthPage) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (loggedIn && onAuthPage) {
    return NextResponse.redirect(new URL('/reservations', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next|favicon.ico).*)'],
};
