import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './ui/App'

function isPrPreview() {
  if (typeof window === 'undefined') return false
  const p = window.location.pathname
  return p.includes('/pr-preview/') || p.includes('/PR-') || p.includes('/pr-')
}

async function enableMocking() {
  // Allow forcing via env for local dev if needed
  const force = import.meta.env.VITE_FORCE_PREVIEW === 'true'
  const shouldMock = force || isPrPreview()
  if (!shouldMock) return

  const { worker } = await import('./mocks/browser')
  await worker.start({
    // Use relative path so it works under nested GitHub Pages paths
    serviceWorker: { url: './mockServiceWorker.js' },
    onUnhandledRequest: 'bypass'
  })
}

enableMocking().finally(() => {
  const root = document.getElementById('root')!
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
})

