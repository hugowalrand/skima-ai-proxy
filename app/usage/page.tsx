export default function UsagePage() {
  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', fontFamily: 'system-ui' }}>
      <h1>Skima Proxy UI</h1>
      <p>This is a reverse-proxy overlay for Skima that provides a cleaner, customized interface.</p>

      <h2>How to Use</h2>
      <ol>
        <li>Ensure you have a valid Skima account and are logged in</li>
        <li>Access any Skima page via: <code>/skima/&lt;path&gt;</code></li>
        <li>Example: <a href="/skima/search?search_id=44850">/skima/search?search_id=44850</a></li>
      </ol>

      <h2>Features</h2>
      <ul>
        <li>Hidden sidebar and demo/trial notifications</li>
        <li>Preserved search functionality</li>
        <li>Custom branding with floating logo</li>
        <li>Responsive design maintained</li>
      </ul>

      <h2>Compliance</h2>
      <p>⚠️ This proxy is for authorized personal/team use only. Ensure you have proper Skima access before using.</p>

      <div style={{ marginTop: '2rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
        <strong>Health Check:</strong> <a href="/__health">/__health</a>
      </div>
    </div>
  )
}