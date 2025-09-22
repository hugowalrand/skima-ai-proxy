import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

const TARGET_ORIGIN = 'https://app.skima.ai'

export async function GET(request: NextRequest, context: { params: { catchall?: string[] } }) {
  const params = await Promise.resolve(context.params)
  const pathSegments = params.catchall || []

  try {
    // Build target URL - proxy all assets from Skima
    const path = pathSegments.join('/')
    const searchParams = request.nextUrl.searchParams.toString()
    const targetUrl = `${TARGET_ORIGIN}/${path}${searchParams ? '?' + searchParams : ''}`

    // Simple headers for asset requests
    const headers: Record<string, string> = {
      'Host': 'app.skima.ai',
      'User-Agent': request.headers.get('user-agent') || 'Mozilla/5.0 (compatible)',
      'Accept': '*/*',
      'Accept-Encoding': 'gzip, deflate',
      'Connection': 'keep-alive',
    }

    // Forward cookies if present
    const cookies = request.headers.get('cookie')
    if (cookies) {
      headers['Cookie'] = cookies
    }

    // Make request to Skima
    const upstreamResponse = await fetch(targetUrl, {
      method: request.method,
      headers,
      redirect: 'follow'
    })

    // Create response with proper headers
    const response = new NextResponse(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText
    })

    // Copy all headers for assets
    upstreamResponse.headers.forEach((value, key) => {
      response.headers.set(key, value)
    })

    // Handle set-cookie headers and rewrite domain
    const currentHost = request.headers.get('host') || 'localhost:3000'
    upstreamResponse.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'set-cookie') {
        const rewrittenCookie = value.replace(/domain=app\.skima\.ai/gi, `domain=${currentHost}`)
        response.headers.set('set-cookie', rewrittenCookie)
      }
    })

    // Remove restrictive headers
    response.headers.delete('content-security-policy')
    response.headers.delete('x-frame-options')
    response.headers.delete('strict-transport-security')

    return response

  } catch (error) {
    console.error('Asset proxy error:', error)
    return new NextResponse('Asset not found', { status: 404 })
  }
}