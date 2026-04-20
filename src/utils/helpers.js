// ─────────────────────────────────────────────────────────────
//  utils/helpers.js  —  Shared formatting & logic helpers
// ─────────────────────────────────────────────────────────────

// ── Item stock status ─────────────────────────────────────────
export function getStatus(item) {
  if (item.quantity === 0)                    return 'out'
  if (item.quantity <= item.lowAlert)         return 'low'
  return 'ok'
}

export const STATUS_LABEL = { ok: 'In Stock', low: 'Low Stock', out: 'Out of Stock' }
export const STATUS_CLASS = {
  ok:  'badge badge-ok',
  low: 'badge badge-low',
  out: 'badge badge-out',
}
export const STATUS_DOT = {
  ok:  'bg-green-400',
  low: 'bg-orange-400',
  out: 'bg-red-400',
}

// ── Currency formatter (INR) ──────────────────────────────────
export function fmtINR(n) {
  return '₹' + (Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })
}

// ── Date formatter ─────────────────────────────────────────────
export function fmtDate(d) {
  if (!d) return '—'
  try {
    return new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    })
  } catch { return '—' }
}

// ── Expiry status ─────────────────────────────────────────────
export function expiryStatus(d) {
  if (!d) return null
  const diff = (new Date(d) - new Date()) / 86_400_000
  if (diff < 0)  return 'expired'
  if (diff < 30) return 'soon'
  return 'ok'
}

export function expiryClass(d) {
  const s = expiryStatus(d)
  if (s === 'expired') return 'text-red-400'
  if (s === 'soon')    return 'text-orange-400'
  return 'text-[#8888a0]'
}

// ── Category color map ────────────────────────────────────────
const CAT_COLORS = {
  'Protein':      { bg: 'rgba(232,255,62,.1)',   text: '#e8ff3e' },
  'Supplements':  { bg: 'rgba(0,212,255,.1)',    text: '#00d4ff' },
  'Pre-Workout':  { bg: 'rgba(255,140,66,.1)',   text: '#ff8c42' },
  'Equipment':    { bg: 'rgba(0,230,138,.1)',    text: '#00e68a' },
  'Accessories':  { bg: 'rgba(155,109,255,.1)',  text: '#9b6dff' },
  'Vitamins':     { bg: 'rgba(255,210,60,.1)',   text: '#ffd23c' },
  'Clothing':     { bg: 'rgba(255,100,150,.1)',  text: '#ff6496' },
  'Hygiene':      { bg: 'rgba(60,180,255,.1)',   text: '#3cb4ff' },
}
const DEFAULT_CAT = { bg: 'rgba(255,255,255,.07)', text: '#8888a0' }

export function catStyle(cat) {
  return CAT_COLORS[cat] || DEFAULT_CAT
}

// ── Text truncation ────────────────────────────────────────────
export function trunc(str, n = 30) {
  if (!str) return '—'
  return str.length > n ? str.slice(0, n) + '…' : str
}

// ── Initials from name / email ────────────────────────────────
export function initials(str) {
  if (!str) return '??'
  const parts = str.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return str.slice(0, 2).toUpperCase()
}

// ── Image URL helper (prepend backend host in dev if needed) ──
export function imgUrl(url) {
  if (!url) return null
  if (url.startsWith('http') || url.startsWith('data:')) return url
  return url  // Vite proxy handles /uploads → backend
}
