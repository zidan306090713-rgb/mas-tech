import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// /admin loads its own bundle, so visitors never download the dashboard code
// eslint-disable-next-line react-refresh/only-export-components -- entry file, not an HMR boundary
const Admin = lazy(() => import('./admin/Admin.jsx'))
const isAdmin = /^\/admin(\/|$)/.test(window.location.pathname)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isAdmin ? (
      <Suspense fallback={<div className="splash" aria-busy="true"><span className="splash-spinner" /></div>}>
        <Admin />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
