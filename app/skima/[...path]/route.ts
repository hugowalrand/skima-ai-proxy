import { NextRequest, NextResponse } from 'next/server'
import { applyPatches } from '@/lib/htmlPatch'

export const runtime = 'edge'

const TARGET_ORIGIN = 'https://app.skima.ai'

export async function GET(request: NextRequest, context: { params: { path?: string[] } }) {
  const params = await Promise.resolve(context.params)
  return handleProxyRequest(request, params.path || [])
}

export async function POST(request: NextRequest, context: { params: { path?: string[] } }) {
  const params = await Promise.resolve(context.params)
  return handleProxyRequest(request, params.path || [])
}

async function handleProxyRequest(request: NextRequest, pathSegments: string[]) {
  try {
    // Build target URL
    const path = pathSegments ? pathSegments.join('/') : ''
    const searchParams = request.nextUrl.searchParams.toString()
    const targetUrl = `${TARGET_ORIGIN}/${path}${searchParams ? '?' + searchParams : ''}`

    // Check if this is a static asset request
    const isAsset = path.match(/\.(js|css|ico|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot|json|xml|txt)$/) ||
                   path.startsWith('_next/') ||
                   path.startsWith('static/')

    // Simple headers - just forward the basics
    const headers: Record<string, string> = {
      'Host': 'app.skima.ai',
      'User-Agent': request.headers.get('user-agent') || 'Mozilla/5.0 (compatible)',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
      'Accept-Encoding': 'gzip, deflate',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
    }

    // Forward cookies if present
    const cookies = request.headers.get('cookie')
    if (cookies) {
      headers['Cookie'] = cookies
    }

    // Get request body if present
    const body = request.method !== 'GET' && request.method !== 'HEAD'
      ? await request.arrayBuffer()
      : undefined

    // Make request to Skima
    const upstreamResponse = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: body ? new Uint8Array(body) : undefined,
      redirect: 'follow'
    })

    // Get current host for cookie rewriting
    const currentHost = request.headers.get('host') || 'localhost:3000'

    // Apply HTML patches if content is HTML
    const contentType = upstreamResponse.headers.get('content-type') || ''
    let finalResponse: Response

    if (contentType.toLowerCase().includes('text/html')) {
      finalResponse = await applyPatches(upstreamResponse, currentHost)
    } else {
      finalResponse = upstreamResponse
    }

    // Create response
    const response = new NextResponse(finalResponse.body, {
      status: finalResponse.status,
      statusText: finalResponse.statusText
    })

    // Copy essential headers
    const essentialHeaders = ['content-type', 'content-length', 'cache-control']
    essentialHeaders.forEach(header => {
      const value = upstreamResponse.headers.get(header)
      if (value) {
        response.headers.set(header, value)
      }
    })

    // Handle set-cookie headers and rewrite domain
    upstreamResponse.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'set-cookie') {
        // Rewrite cookie domain to current host
        const rewrittenCookie = value.replace(/domain=app\.skima\.ai/gi, `domain=${currentHost}`)
        response.headers.append('set-cookie', rewrittenCookie)
      }
    })

    // Remove restrictive headers
    response.headers.delete('content-security-policy')
    response.headers.delete('x-frame-options')
    response.headers.delete('strict-transport-security')

    // Add CORS headers to allow everything
    response.headers.set('Access-Control-Allow-Origin', '*')
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.headers.set('Access-Control-Allow-Headers', '*')

    return response

  } catch (error) {
    console.error('Proxy error:', error)

    return new NextResponse(
      `<html><body><h1>Proxy Error</h1><p>${error instanceof Error ? error.message : 'Unknown error'}</p></body></html>`,
      {
        status: 500,
        headers: { 'content-type': 'text/html' }
      }
    )
  }
}