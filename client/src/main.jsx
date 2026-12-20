import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App.jsx'
import { AuthProvider } from './features/auth/AuthProvider.jsx'
import { createClientSession } from './features/auth/clientAuth.js'
import './index.css'

const { manager, visitsApi, activateAccount } = createClientSession()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider manager={manager}>
      <App visitsApi={visitsApi} activateAccount={activateAccount} />
    </AuthProvider>
  </StrictMode>,
)
