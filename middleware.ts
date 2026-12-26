import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { getJwtSecret } from '@/lib/auth';
import { isLicensed } from '@/lib/license';

// These work without a license.
const LICENSE_SKIP_PATHS = [
  '/license-required',
  '/admin/login',
  '/api/admin/login',
  '/_next',
  '/favicon.ico',
];

async function adminAuthMiddleware(request: NextRequest): Promise<NextResponse | null> {
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const token = request.cookies.get('admin_token')?.value;

    if (!token) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      return NextResponse.redirect(url);
    }

    try {
      await jwtVerify(token, getJwtSecret());
      return null;
    } catch {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      return NextResponse.redirect(url);
    }
  }

  return null;
}

export default async function middleware(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  const needsLicense = !LICENSE_SKIP_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  if (needsLicense && !(await isLicensed((work) => event.waitUntil(work)))) {
    const url = request.nextUrl.clone();
    url.pathname = '/license-required';
    return NextResponse.redirect(url);
  }

  return (await adminAuthMiddleware(request)) ?? NextResponse.next();
}

export const config = {
  // Only the Node.js runtime keeps the answer of the license server between visits.
  runtime: 'nodejs',
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
