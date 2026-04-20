export default function StatCard({ label, value, sub, icon, accent = '#e8ff3e' }) {
  return (
    <div className="stat-card" style={{ '--accent': accent }}>
      <div style={{ position: 'absolute', inset: 0, background: accent, opacity: 0.05, pointerEvents: 'none', borderRadius: 12 }} />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#8888a0', marginBottom: 8 }}>{label}</p>
          <p style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 36, lineHeight: 1, color: accent === '#e8ff3e' ? '#eeeef5' : accent }}>{value}</p>
          {sub && <p style={{ fontSize: 11, color: '#5a5a72', marginTop: 6 }}>{sub}</p>}
        </div>
        <div style={{ fontSize: 28, opacity: 0.15, userSelect: 'none' }}>{icon}</div>
      </div>
    </div>
  )
}
