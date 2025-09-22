import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

const TARGET_ORIGIN = 'https://app.skima.ai'

export async function GET(request: NextRequest, context: { params: { asset: string } }) {
  const params = await Promise.resolve(context.params)
  const asset = params.asset

  // Only handle actual assets, not our app routes
  if (!asset.match(/\.(js|css|ico|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot|json|xml|txt)$/) &&
      !asset.startsWith('_') &&
      !asset.match(/^\d+-.+$/) &&
      !asset.match(/^\d+\..+$/) &&
      !asset.match(/^[A-Za-z]+-[A-Za-z]+\..+$/)) {
    return new NextResponse('Not Found', { status: 404 })
  }

  try {
    // Handle dynamic chunks that should go to _next/static/chunks/
    let targetUrl = `${TARGET_ORIGIN}/${asset}`

    // Handle different types of Next.js assets based on patterns
    if (asset.match(/^\d+\.[a-f0-9]+\.(js|css)$/)) {
      // JS/CSS chunks go to _next/static/chunks/
      targetUrl = `${TARGET_ORIGIN}/_next/static/chunks/${asset}`
    } else if (asset.match(/^[a-zA-Z0-9-]+\.[a-f0-9]+\.(woff|woff2|ttf|eot)$/)) {
      // Font files go to _next/static/media/
      targetUrl = `${TARGET_ORIGIN}/_next/static/media/${asset}`
    }

    const headers: Record<string, string> = {
      'Host': 'app.skima.ai',
      'User-Agent': request.headers.get('user-agent') || 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': '*/*',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'DNT': '1',
      'Connection': 'keep-alive',
      'Sec-Fetch-Dest': 'script',
      'Sec-Fetch-Mode': 'no-cors',
      'Sec-Fetch-Site': 'same-origin',
      'Cache-Control': 'max-age=0',
    }

    const cookies = request.headers.get('cookie')
    if (cookies) {
      headers['Cookie'] = cookies
    }

    let upstreamResponse: Response
    try {
      // First attempt - direct request
      upstreamResponse = await fetch(targetUrl, {
        method: request.method,
        headers,
        redirect: 'follow'
      })

      // If we get 401/403, it might be IP blocking
      if (upstreamResponse.status === 401 || upstreamResponse.status === 403) {
        throw new Error('IP blocked, trying alternative approach')
      }
    } catch (error) {
      // Alternative approach: try with different headers
      const altHeaders = {
        ...headers,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'X-Forwarded-For': '8.8.8.8',
        'X-Real-IP': '8.8.8.8',
      }

      upstreamResponse = await fetch(targetUrl, {
        method: request.method,
        headers: altHeaders,
        redirect: 'follow'
      })
    }

    const response = new NextResponse(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText
    })

    // Copy essential headers
    upstreamResponse.headers.forEach((value, key) => {
      if (!key.toLowerCase().startsWith('set-cookie')) {
        response.headers.set(key, value)
      }
    })

    return response

  } catch (error) {
    console.error('Asset proxy error:', error)
    return new NextResponse('Asset not found', { status: 404 })
  }
}