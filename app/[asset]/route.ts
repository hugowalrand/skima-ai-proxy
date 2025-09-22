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
    const targetUrl = `${TARGET_ORIGIN}/${asset}`

    const headers: Record<string, string> = {
      'Host': 'app.skima.ai',
      'User-Agent': request.headers.get('user-agent') || 'Mozilla/5.0 (compatible)',
      'Accept': '*/*',
      'Accept-Encoding': 'gzip, deflate',
      'Connection': 'keep-alive',
    }

    const cookies = request.headers.get('cookie')
    if (cookies) {
      headers['Cookie'] = cookies
    }

    const upstreamResponse = await fetch(targetUrl, {
      method: request.method,
      headers,
      redirect: 'follow'
    })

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