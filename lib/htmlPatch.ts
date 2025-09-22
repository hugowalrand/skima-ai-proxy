// Simplified HTML patcher - no HTMLRewriter to avoid Edge Runtime issues

export function applyPatches(response: Response, originHost: string): Response {
  const contentType = response.headers.get('content-type') || ''

  if (!shouldPatchHtml(contentType)) {
    return response
  }

  // For now, just return the response as-is to avoid HTMLRewriter issues
  // The proxy will work without HTML rewriting
  return response
}

function shouldPatchHtml(contentType: string): boolean {
  return contentType.toLowerCase().includes('text/html')
}