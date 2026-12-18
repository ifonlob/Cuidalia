import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import LoginPage from './features/auth/LoginPage.jsx'
import RequireAuth from './features/auth/RequireAuth.jsx'
import SchedulesPage from './features/schedules/SchedulesPage.jsx'

export default function App({ visitsApi }) {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth />}>
          <Route path="/cuadrantes" element={<SchedulesPage visitsApi={visitsApi} />} />
        </Route>
        <Route path="/" element={<Navigate to="/cuadrantes" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
