import { NextRequest, NextResponse } from 'next/server';

const KOLLECTIVE_HOSTS = new Set([
  'thekollectivehospitality.com',
  'www.thekollectivehospitality.com',
]);

const INNER_CIRCLE_HOSTS = new Set([
  'innercircle.thekollectivehospitality.com',
  'houstatlantavegas.com',
  'www.houstatlantavegas.com',
]);

export function middleware(request: NextRequest) {
  const hostname = (request.headers.get('host') || '').split(':')[0].toLowerCase();
  const pathname = request.nextUrl.pathname;

  if (INNER_CIRCLE_HOSTS.has(hostname)) {
    if (pathname === '/') {
      const url = request.nextUrl.clone();
      url.pathname = '/inner-circle';
      return NextResponse.rewrite(url);
    }
    if (pathname === '/revenue-review') {
      const url = request.nextUrl.clone();
      url.pathname = '/inner-circle/revenue-review';
      return NextResponse.rewrite(url);
    }
    if (pathname === '/brief') {
      const url = request.nextUrl.clone();
      url.pathname = '/inner-circle/brief';
      return NextResponse.rewrite(url);
    }
  }

  // Private teammate dashboards. Each person opens theirs from a link (#t=...); the page itself holds no data.
  // Only The Kollective's address serves it. The public team page stays at /team.
  if (pathname === '/team-dashboard' || pathname === '/team-dashboard/index.html') {
    const url = request.nextUrl.clone();
    if (!KOLLECTIVE_HOSTS.has(hostname) && !hostname.endsWith('.vercel.app') && hostname !== 'localhost') return new NextResponse('Not found', { status: 404 });
    url.pathname = '/team-dashboard/index.html';
    const page = NextResponse.rewrite(url);
    page.headers.set('X-Robots-Tag', 'noindex, nofollow');
    page.headers.set('Referrer-Policy', 'no-referrer');
    page.headers.set('X-Frame-Options', 'DENY');
    page.headers.set('Cache-Control', 'no-store');
    return page;
  }

  // Private Kollective teammate pages, no sign-in: /my/<name>-<code>. The page itself
  // holds no data and opens an encrypted file (scripts/team-pages/build.mjs).
  if (pathname === '/my' || pathname.startsWith('/my/')) {
    if (!KOLLECTIVE_HOSTS.has(hostname) && !hostname.endsWith('.vercel.app') && hostname !== 'localhost') return new NextResponse('Not found', { status: 404 });
    const url = request.nextUrl.clone();
    url.pathname = '/my/index.html';
    const page = NextResponse.rewrite(url);
    page.headers.set('X-Robots-Tag', 'noindex, nofollow');
    page.headers.set('Referrer-Policy', 'no-referrer');
    // Only Dr. Dorsey's own command center may show a page inside a frame (view only, see public/my/index.html).
    page.headers.set('Content-Security-Policy', "frame-ancestors https://thedoctordorsey.com https://www.thedoctordorsey.com");
    page.headers.set('Cache-Control', 'no-store');
    return page;
  }

  if (KOLLECTIVE_HOSTS.has(hostname) && pathname === '/inner-circle') {
    return NextResponse.redirect(new URL('https://innercircle.thekollectivehospitality.com'));
  }

  // The /kollective prefix check below would otherwise expose this older page.
  if (KOLLECTIVE_HOSTS.has(hostname) && pathname === '/kollective-portfolio') {
    const url = request.nextUrl.clone();
    url.pathname = '/portfolio';
    return NextResponse.redirect(url);
  }

  // Shared app, auth, API, and destination routes live at the root. Keep them
  // outside the public /kollective rewrite so email confirmations and app
  // sessions always land on their real handlers.
  if (
    KOLLECTIVE_HOSTS.has(hostname) &&
    !pathname.startsWith('/kollective') &&
    !pathname.startsWith('/app') &&
    !pathname.startsWith('/auth/') &&
    !pathname.startsWith('/api/') &&
    !pathname.startsWith('/go/')
  ) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === '/' ? '/kollective' : `/kollective${pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)', '/team-dashboard/index.html', '/my/index.html'],
};
