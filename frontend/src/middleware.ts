import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const role = request.cookies.get('role')?.value;
  const { pathname, searchParams } = request.nextUrl;

  // ---- BYPASS : si on vient de se deconnecter, ne pas rediriger ----
  const isLogout = searchParams.get('logout') === '1';

  if (pathname === '/login' && isLogout) {
    return NextResponse.next();
  }

  // ---- Espace ADMIN ----
  if (pathname.startsWith('/admin')) {
    if (!token) return NextResponse.redirect(new URL('/login', request.url));
    if (role !== 'super_admin') return NextResponse.redirect(new URL('/dashboard', request.url));
    return NextResponse.next();
  }

  // ---- Espace DASHBOARD ----
  if (pathname.startsWith('/dashboard')) {
    if (!token) return NextResponse.redirect(new URL('/login', request.url));
    if (role === 'super_admin') return NextResponse.redirect(new URL('/admin', request.url));
    return NextResponse.next();
  }

  // ---- Login : rediriger si deja connecte (SAUF si logout=1) ----
  if (pathname === '/login' && token && !isLogout) {
    if (role === 'super_admin') return NextResponse.redirect(new URL('/admin', request.url));
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/login'],
};