import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // Define paths that require authentication
  const isProtectedPath = pathname.startsWith('/store') || pathname.startsWith('/admin');
  
  // Define paths that require the user to be unauthenticated (login page)
  const isAuthPath = pathname === '/login';

  if (isProtectedPath && !token) {
    // Redirect to login
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPath && token) {
    // If already logged in, redirect to store
    const storeUrl = new URL('/store', request.url);
    return NextResponse.redirect(storeUrl);
  }

  return NextResponse.next();
}

// Config to run proxy only on specific paths
export const config = {
  matcher: [
    '/admin',
    '/admin/:path*',
    '/store',
    '/store/:path*',
    '/login',
  ],
};
