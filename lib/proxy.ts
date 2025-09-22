import { NextRequest } from 'next/server'

export function rewriteSetCookie(setCookieHeaders: string[], host: string): string[] {
  return setCookieHeaders.map(cookie => {
    // Parse and rewrite the cookie domain
    const parts = cookie.split(';').map(part => part.trim())
    const updatedParts = parts.map(part => {
      if (part.toLowerCase().startsWith('domain=')) {
        return `Domain=${host}`
      }
      return part
    })

    // If no domain was specified, add our domain
    const hasDomain = parts.some(part => part.toLowerCase().startsWith('domain='))
    if (!hasDomain) {
      updatedParts.push(`Domain=${host}`)
    }

    return updatedParts.join('; ')
  })
}

export function rewriteLocationHeader(location: string): string {
  if (location.startsWith('https://app.skima.ai/')) {
    return location.replace('https://app.skima.ai/', '/skima/')
  }
  return location
}

export function shouldPatchHtml(contentType: string): boolean {
  return contentType.toLowerCase().includes('text/html')
}

export function buildProxyHeaders(request: NextRequest, targetOrigin: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Host': new URL(targetOrigin).hostname,
    'Origin': targetOrigin,
    'Referer': targetOrigin,
  }

  // Forward essential headers
  const forwardHeaders = [
    'cookie',
    'user-agent',
    'accept',
    'accept-language',
    'accept-encoding',
    'authorization',
    'content-type',
    'content-length'
  ]

  forwardHeaders.forEach(headerName => {
    const value = request.headers.get(headerName)
    if (value) {
      headers[headerName] = value
    }
  })

  return headers
}

export function filterResponseHeaders(headers: Headers): Record<string, string> {
  const filtered: Record<string, string> = {}

  // Headers to forward from the response
  const allowedHeaders = [
    'content-type',
    'content-length',
    'cache-control',
    'expires',
    'last-modified',
    'etag'
  ]

  allowedHeaders.forEach(headerName => {
    const value = headers.get(headerName)
    if (value) {
      filtered[headerName] = value
    }
  })

  return filtered
}