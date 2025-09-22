import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Redirect root to skima home page
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/skima/search', request.url))
  }

  // Let /skima routes go to the skima proxy
  if (pathname.startsWith('/skima/')) {
    return NextResponse.next()
  }

  // For static assets (.js, .css, .ico, etc.), let them go to the catchall proxy
  if (pathname.match(/\.(js|css|ico|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot)$/)) {
    return NextResponse.next()
  }

  // For other paths that might be Skima assets, let them through
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|__health).*)'
  ]
}