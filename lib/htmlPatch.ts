// Simple HTML patcher - no complex branding, just basic functionality
// @ts-ignore - HTMLRewriter is available in Edge Runtime
declare const HTMLRewriter: any

const INJECTED_CSS = `
<style id="__skima-simple">
/* Basic cleanup */
body {
  margin: 0 !important;
  padding: 0 !important;
}

/* Make sure search and results are visible */
[type="search"],
input[placeholder*="search" i],
.search-bar,
[class*="search"] {
  display: block !important;
  visibility: visible !important;
}

/* Full width layout */
.container,
.main-content,
[role="main"] {
  max-width: 100% !important;
  width: 100% !important;
}
</style>`

export function applyPatches(response: Response, originHost: string): Response {
  const contentType = response.headers.get('content-type') || ''

  if (!shouldPatchHtml(contentType)) {
    return response
  }

  // @ts-ignore - HTMLRewriter is available in Edge Runtime
  const rewriter = new HTMLRewriter()

  // Inject minimal CSS in head
  rewriter.on('head', {
    element(element: any) {
      element.append(INJECTED_CSS, { html: true })
    }
  })

  // Rewrite internal links to go through our proxy
  rewriter.on('a[href]', {
    element(element: any) {
      const href = element.getAttribute('href')
      if (!href) return

      if (href.startsWith('/')) {
        element.setAttribute('href', '/skima' + href)
      } else if (href.startsWith('https://app.skima.ai/')) {
        element.setAttribute('href', href.replace('https://app.skima.ai/', '/skima/'))
      }
    }
  })

  rewriter.on('form[action]', {
    element(element: any) {
      const action = element.getAttribute('action')
      if (!action) return

      if (action.startsWith('/')) {
        element.setAttribute('action', '/skima' + action)
      } else if (action.startsWith('https://app.skima.ai/')) {
        element.setAttribute('action', action.replace('https://app.skima.ai/', '/skima/'))
      }
    }
  })

  return rewriter.transform(response)
}

function shouldPatchHtml(contentType: string): boolean {
  return contentType.toLowerCase().includes('text/html')
}