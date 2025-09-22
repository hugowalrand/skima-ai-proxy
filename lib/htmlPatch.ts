// HTML patcher using string replacement (no HTMLRewriter)

export async function applyPatches(response: Response, originHost: string): Promise<Response> {
  const contentType = response.headers.get('content-type') || ''

  if (!shouldPatchHtml(contentType)) {
    return response
  }

  try {
    // Get the HTML content
    const html = await response.text()

    // Simple string replacements to fix asset paths (avoid double-patching)
    let patchedHtml = html
      // First, rewrite _next paths specifically
      .replace(/src="\/_next\//g, 'src="/skima/_next/')
      .replace(/href="\/_next\//g, 'href="/skima/_next/')
      // Then rewrite other relative paths, but exclude those already with /skima/
      .replace(/src="\/(?!skima\/)([^"]*\.(js|css|ico|png|jpg|jpeg|gif|svg))"/g, 'src="/skima/$1"')
      .replace(/href="\/(?!skima\/)([^"]*\.(js|css|ico|png|jpg|jpeg|gif|svg))"/g, 'href="/skima/$1"')
      // Rewrite absolute skima.ai URLs to go through proxy
      .replace(/src="https:\/\/app\.skima\.ai\/([^"]*)"/g, 'src="/skima/$1"')
      .replace(/href="https:\/\/app\.skima\.ai\/([^"]*)"/g, 'href="/skima/$1"')

    // Return new response with patched HTML
    return new Response(patchedHtml, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers
    })

  } catch (error) {
    console.error('HTML patching error:', error)
    return response
  }
}

function shouldPatchHtml(contentType: string): boolean {
  return contentType.toLowerCase().includes('text/html')
}