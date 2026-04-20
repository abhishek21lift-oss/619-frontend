// ─────────────────────────────────────────────────────────────
//  pages/Login.jsx  —  Clean login + signup, no demo account
// ─────────────────────────────────────────────────────────────
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const S = {
  wrap:    { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 },
  center:  { width: '100%', maxWidth: 400 },
  logo:    { textAlign: 'center', marginBottom: 32 },
  logoTxt: { fontFamily: "'Bebas Neue', sans-serif", fontSize: 56, letterSpacing: '0.12em', color: '#e8ff3e', textShadow: '0 0 40px rgba(232,255,62,0.4)', lineHeight: 1 },
  logoSub: { fontSize: 10, letterSpacing: '0.3em', color: '#5a5a72', textTransform: 'uppercase', marginTop: 6 },
  box:     { background: '#0e0e18', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 18, padding: 28, boxShadow: '0 25px 60px rgba(0,0,0,0.5)' },
  tabs:    { display: 'flex', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, overflow: 'hidden', marginBottom: 24 },
  tabAct:  { flex: 1, padding: '11px 0', fontSize: 13, fontWeight: 700, cursor: 'pointer', border: 'none', background: '#e8ff3e', color: '#080810', fontFamily: 'Inter, sans-serif', transition: 'all 0.15s' },
  tabInact:{ flex: 1, padding: '11px 0', fontSize: 13, fontWeight: 700, cursor: 'pointer', border: 'none', background: 'transparent', color: '#888', fontFamily: 'Inter, sans-serif', transition: 'all 0.15s' },
  label:   { display: 'block', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#8888a0', marginBottom: 6 },
  input:   { width: '100%', padding: '11px 13px', background: '#1a1a28', border: '1px solid rgba(255,255,255,0.08)', color: '#eeeef5', borderRadius: 8, fontSize: 14, fontFamily: 'Inter, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s' },
  fgroup:  { marginBottom: 16 },
  errBox:  { background: 'rgba(255,69,96,0.1)', border: '1px solid rgba(255,69,96,0.3)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 12, color: '#ff8899', lineHeight: 1.6 },
  submit:  { width: '100%', padding: '13px', borderRadius: 10, border: 'none', background: '#e8ff3e', color: '#080810', fontWeight: 800, fontSize: 14, cursor: 'pointer', fontFamily: 'Inter, sans-serif', transition: 'all 0.18s', marginTop: 4 },
  hint:    { textAlign: 'center', fontSize: 11, color: '#5a5a72', marginTop: 20, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.06)' },
}

export default function Login() {
  const [tab,     setTab]     = useState('login')
  const [form,    setForm]    = useState({ name: '', email: '', password: '' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [focus,   setFocus]   = useState('')

  const { login, signup } = useAuth()
  const navigate = useNavigate()

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setError('') }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.email.trim())        return setError('Email is required.')
    if (!form.password)            return setError('Password is required.')
    if (form.password.length < 6)  return setError('Password must be at least 6 characters.')
    if (tab === 'signup' && !form.name.trim()) return setError('Full name is required.')

    setLoading(true)
    try {
      if (tab === 'login') {
        await login({ email: form.email.trim(), password: form.password })
      } else {
        await signup({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      }
      navigate('/', { replace: true })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        (err.code === 'ERR_NETWORK'
          ? '❌ Cannot reach server. Make sure the backend is running:\n  cd backend && npm run dev'
          : err.message || 'Something went wrong. Try again.')
      )
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = (name) => ({
    ...S.input,
    borderColor: focus === name ? 'rgba(232,255,62,0.5)' : 'rgba(255,255,255,0.08)',
  })

  return (
    <div style={S.wrap}>
      <div style={S.center}>

        {/* Logo */}
        <div style={S.logo}>
          <div style={S.logoTxt}>619</div>
          <div style={S.logoSub}>Personal Training · Inventory</div>
        </div>

        <div style={S.box}>

          {/* Login / Sign Up tabs */}
          <div style={S.tabs}>
            <button type="button" style={tab === 'login' ? S.tabAct : S.tabInact}
              onClick={() => { setTab('login'); setError('') }}>
              Login
            </button>
            <button type="button" style={tab === 'signup' ? S.tabAct : S.tabInact}
              onClick={() => { setTab('signup'); setError('') }}>
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>

            {/* Name — signup only */}
            {tab === 'signup' && (
              <div style={S.fgroup}>
                <label style={S.label}>Full Name</label>
                <input
                  type="text" placeholder="Abhishek Katiyar"
                  value={form.name} onChange={e => set('name', e.target.value)}
                  onFocus={() => setFocus('name')} onBlur={() => setFocus('')}
                  style={inputStyle('name')} autoComplete="name"
                />
              </div>
            )}

            {/* Email */}
            <div style={S.fgroup}>
              <label style={S.label}>Email Address</label>
              <input
                type="email" placeholder="you@example.com"
                value={form.email} onChange={e => set('email', e.target.value)}
                onFocus={() => setFocus('email')} onBlur={() => setFocus('')}
                style={inputStyle('email')} autoComplete="email"
              />
            </div>

            {/* Password */}
            <div style={S.fgroup}>
              <label style={S.label}>Password</label>
              <input
                type="password" placeholder={tab === 'signup' ? 'Min 6 characters' : '••••••••'}
                value={form.password} onChange={e => set('password', e.target.value)}
                onFocus={() => setFocus('pass')} onBlur={() => setFocus('')}
                style={inputStyle('pass')}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
              />
            </div>

            {/* Error */}
            {error && <div style={S.errBox}>{error}</div>}

            {/* Submit */}
            <button
              type="submit" disabled={loading}
              style={{ ...S.submit, opacity: loading ? 0.7 : 1 }}
            >
              {loading
                ? (tab === 'login' ? 'Signing in…' : 'Creating account…')
                : (tab === 'login' ? 'Login →' : 'Create Account →')}
            </button>
          </form>

          {/* Switch tab hint */}
          <div style={S.hint}>
            {tab === 'login' ? (
              <>Don't have an account?{' '}
                <button type="button" onClick={() => { setTab('signup'); setError('') }}
                  style={{ color: '#e8ff3e', background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
                  Sign Up
                </button>
              </>
            ) : (
              <>Already have an account?{' '}
                <button type="button" onClick={() => { setTab('login'); setError('') }}
                  style={{ color: '#e8ff3e', background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
                  Login
                </button>
              </>
            )}
          </div>
        </div>

        {/* Backend check link */}
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button type="button" onClick={checkBackend}
            style={{ fontSize: 10, color: '#3a3a52', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
            Test backend connection
          </button>
        </div>
      </div>
    </div>
  )
}

async function checkBackend() {
  try {
    const res  = await fetch('/api/health')
    const data = await res.json()
    if (data.status === 'ok') {
      alert('✅ Backend is running!\nDatabase: ' + data.db + '\nPort: ' + data.port)
    } else {
      alert('⚠️ Backend responded but DB error:\n' + JSON.stringify(data))
    }
  } catch {
    alert(
      '❌ Cannot reach backend on http://localhost:4000\n\n' +
      'Fix:\n' +
      '1. Open a terminal\n' +
      '2. cd 619-saas/backend\n' +
      '3. npm run dev\n\n' +
      'You should see: 🚀 619 Inventory API running'
    )
  }
}
