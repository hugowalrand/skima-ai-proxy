// HTML patcher using string replacement (no HTMLRewriter)

export async function applyPatches(response: Response, originHost: string): Promise<Response> {
  const contentType = response.headers.get('content-type') || ''

  if (!shouldPatchHtml(contentType)) {
    return response
  }

  try {
    // Get the HTML content
    const html = await response.text()

    // Simple string replacements to fix asset paths
    let patchedHtml = html
      // Rewrite relative script and link src to go through skima proxy
      .replace(/src="\/([^"]*\.(js|css|ico|png|jpg|jpeg|gif|svg))"/g, 'src="/skima/$1"')
      .replace(/href="\/([^"]*\.(js|css|ico|png|jpg|jpeg|gif|svg))"/g, 'href="/skima/$1"')
      // Rewrite absolute skima.ai URLs to go through proxy
      .replace(/src="https:\/\/app\.skima\.ai\/([^"]*)"/g, 'src="/skima/$1"')
      .replace(/href="https:\/\/app\.skima\.ai\/([^"]*)"/g, 'href="/skima/$1"')
      // Fix any remaining absolute paths that might exist
      .replace(/\/\/_next\//g, '/skima/_next/')
      .replace(/\/static\//g, '/skima/static/')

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