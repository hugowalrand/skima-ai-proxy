'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function LoginRequiredContent() {
  const searchParams = useSearchParams()
  const redirectPath = searchParams.get('redirect') || '/skima/'

  return (
    <div style={{
      padding: '2rem',
      maxWidth: '600px',
      margin: '2rem auto',
      fontFamily: 'system-ui',
      textAlign: 'center',
      border: '1px solid #ddd',
      borderRadius: '8px'
    }}>
      <h1 style={{ color: '#d73a49' }}>Skima Session Required</h1>

      <p>To access the proxied Skima interface, you need an active Skima session.</p>

      <div style={{
        background: '#f6f8fa',
        padding: '1rem',
        borderRadius: '6px',
        margin: '1rem 0'
      }}>
        <strong>Steps to proceed:</strong>
        <ol style={{ textAlign: 'left', margin: '1rem 0' }}>
          <li>Open <a href="https://app.skima.ai" target="_blank" rel="noopener noreferrer">app.skima.ai</a> in a new tab</li>
          <li>Log in to your Skima account</li>
          <li>Return to this tab and click the button below</li>
        </ol>
      </div>

      <a
        href={redirectPath}
        style={{
          display: 'inline-block',
          padding: '0.75rem 1.5rem',
          backgroundColor: '#0366d6',
          color: 'white',
          textDecoration: 'none',
          borderRadius: '6px',
          fontWeight: '500'
        }}
      >
        Continue to Proxied Skima
      </a>

      <p style={{ fontSize: '0.9em', color: '#666', marginTop: '1rem' }}>
        This proxy requires a valid Skima session to function properly.
      </p>
    </div>
  )
}

export default function LoginRequiredPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginRequiredContent />
    </Suspense>
  )
}