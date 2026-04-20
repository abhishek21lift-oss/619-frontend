// ─────────────────────────────────────────────────────────────
//  context/AuthContext.jsx
//
//  Provides: user, token, login(), logout(), isLoading
//  Persists token in localStorage across page reloads.
// ─────────────────────────────────────────────────────────────
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../api/auth.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,      setUser]      = useState(null)
  const [isLoading, setIsLoading] = useState(true)   // true while restoring session

  // ── Restore session on mount ────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('619_token')
    if (!token) { setIsLoading(false); return }

    // Validate token is still good by fetching /me
    authApi.me()
      .then(res => setUser(res.data.user))
      .catch(() => {
        localStorage.removeItem('619_token')
        localStorage.removeItem('619_user')
      })
      .finally(() => setIsLoading(false))
  }, [])

  // ── Login: store token + user ────────────────────────────
  const login = useCallback(async ({ email, password }) => {
    const res = await authApi.login({ email, password })
    const { token, user } = res.data
    localStorage.setItem('619_token', token)
    localStorage.setItem('619_user',  JSON.stringify(user))
    setUser(user)
    return user
  }, [])

  // ── Signup: store token + user ───────────────────────────
  const signup = useCallback(async ({ name, email, password }) => {
    const res = await authApi.signup({ name, email, password })
    const { token, user } = res.data
    localStorage.setItem('619_token', token)
    localStorage.setItem('619_user',  JSON.stringify(user))
    setUser(user)
    return user
  }, [])

  // ── Logout: clear everything ─────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem('619_token')
    localStorage.removeItem('619_user')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Convenience hook
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
