import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider }   from './context/AuthContext.jsx'
import ProtectedRoute     from './components/ProtectedRoute.jsx'
import Layout             from './components/Layout.jsx'
import Login              from './pages/Login.jsx'
import Dashboard          from './pages/Dashboard.jsx'
import Inventory          from './pages/Inventory.jsx'
import Alerts             from './pages/Alerts.jsx'
import Analytics          from './pages/Analytics.jsx'
import Database           from './pages/Database.jsx'
import Setup              from './pages/Setup.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index             element={<Dashboard />} />
            <Route path="inventory"  element={<Inventory />} />
            <Route path="alerts"     element={<Alerts />} />
            <Route path="analytics"  element={<Analytics />} />
            <Route path="database"   element={<Database />} />
            <Route path="setup"      element={<Setup />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
