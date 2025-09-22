export default function HomePage() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>Skima Simple Proxy</h1>
      <p>This is a simplified reverse proxy for Skima AI search.</p>

      <div style={{ margin: '2rem 0' }}>
        <h2>Quick Start</h2>
        <p>Access Skima through the proxy:</p>
        <ul>
          <li><a href="/skima/">Skima Home</a></li>
          <li><a href="/skima/search">Skima Search</a></li>
        </ul>
      </div>

      <div style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '8px' }}>
        <strong>How it works:</strong>
        <ol>
          <li>All requests to /skima/* are proxied to app.skima.ai</li>
          <li>HTML responses get basic CSS injection for layout cleanup</li>
          <li>Internal links are rewritten to stay within the proxy</li>
          <li>No authentication restrictions - direct access</li>
        </ol>
      </div>
    </div>
  )
}