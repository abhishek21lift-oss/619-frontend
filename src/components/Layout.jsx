import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Package, Bell, Database, BarChart2, Settings, LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useStats } from '../hooks/useItems.js'
import { initials, fmtINR } from '../utils/helpers.js'

const NAV = [
  { to: '/',          icon: Package,   label: 'Dashboard'  },
  { to: '/inventory', icon: Package,   label: 'Inventory'  },
  { to: '/alerts',    icon: Bell,      label: 'Alerts'     },
  { to: '/analytics', icon: BarChart2, label: 'Analytics'  },
  { to: '/database',  icon: Database,  label: 'DB Viewer'  },
  { to: '/setup',     icon: Settings,  label: 'Setup'      },
]

export default function Layout() {
  const { user, logout }     = useAuth()
  const { data: stats }      = useStats()
  const navigate             = useNavigate()
  const [open, setOpen]      = useState(false)

  const lowCount = (stats?.lowStockItems || 0) + (stats?.outOfStock || 0)

  function handleLogout() { logout(); navigate('/login', { replace: true }) }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* Mobile overlay */}
      {open && (
        <div onClick={() => setOpen(false)} style={{
          position: 'fixed', inset: 0, zIndex: 40,
          background: 'rgba(0,0,0,0.6)',
          display: 'none',
        }} className="lg-hidden-overlay" />
      )}

      {/* ── Sidebar ── */}
      <aside style={{
        width: 240, flexShrink: 0,
        background: '#0e0e18',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top: 0, left: 0, height: '100vh',
        zIndex: 50,
        transform: open ? 'translateX(0)' : undefined,
        transition: 'transform 0.3s',
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 20px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 32, letterSpacing: '0.1em', color: '#e8ff3e', textShadow: '0 0 30px rgba(232,255,62,0.4)', lineHeight: 1 }}>619</div>
              <div style={{ fontSize: 9, letterSpacing: '0.2em', color: '#5a5a72', textTransform: 'uppercase', marginTop: 3 }}>Personal Training</div>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
          <div style={{ padding: '4px 12px', marginBottom: 4, fontSize: 9, letterSpacing: '0.2em', color: '#5a5a72', textTransform: 'uppercase' }}>Menu</div>
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 16px', marginBottom: 2,
                fontSize: 13, fontWeight: 600,
                color: isActive ? '#e8ff3e' : '#8888a0',
                background: isActive ? 'rgba(232,255,62,0.07)' : 'transparent',
                borderLeft: `2px solid ${isActive ? '#e8ff3e' : 'transparent'}`,
                textDecoration: 'none',
                transition: 'all 0.15s',
                borderRadius: '0 8px 8px 0',
              })}
            >
              <Icon size={15} />
              <span>{label}</span>
              {label === 'Alerts' && lowCount > 0 && (
                <span style={{ marginLeft: 'auto', background: '#ff4560', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 20 }}>
                  {lowCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Stats strip */}
        {stats && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { label: 'SKUs',  value: stats.totalItems,           color: '#e8ff3e' },
                { label: 'Value', value: fmtINR(stats.totalValue||0), color: '#00d4ff' },
              ].map(s => (
                <div key={s.label} style={{ background: '#1a1a28', borderRadius: 8, padding: '8px 0', textAlign: 'center' }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 700, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 9, color: '#5a5a72', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* User profile */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#e8ff3e,#00d4ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: '#080810', flexShrink: 0 }}>
            {initials(user?.name || user?.email)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#eeeef5', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name || 'User'}
            </div>
            <div style={{ fontSize: 10, color: '#5a5a72', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.email}
            </div>
          </div>
          <button onClick={handleLogout} title="Logout"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5a5a72', padding: 4, display: 'flex', alignItems: 'center' }}
            onMouseOver={e => e.currentTarget.style.color='#ff4560'}
            onMouseOut={e => e.currentTarget.style.color='#5a5a72'}
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', marginLeft: 240, minWidth: 0 }}>

        {/* Topbar */}
        <header style={{
          position: 'sticky', top: 0, zIndex: 30,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 20px', height: 56,
          background: 'rgba(8,8,16,0.9)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {lowCount > 0 && (
              <NavLink to="/alerts" style={{
                display: 'flex', alignItems: 'center', gap: 6,
                fontSize: 12, color: '#ff8c42',
                background: 'rgba(255,140,66,0.1)',
                border: '1px solid rgba(255,140,66,0.2)',
                padding: '6px 12px', borderRadius: 8,
                textDecoration: 'none',
              }}>
                <Bell size={13} />
                {lowCount} alert{lowCount !== 1 ? 's' : ''}
              </NavLink>
            )}
          </div>
        </header>

        <main style={{ flex: 1, overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
