import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Redirect root to skima home page
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/skima/search', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|brand-logo.png|__health).*)'
  ]
}