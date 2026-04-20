// ─────────────────────────────────────────────────────────────
//  api/items.js  —  Inventory Items API
// ─────────────────────────────────────────────────────────────
import api from './axios.js'

export const itemsApi = {
  // List with search/filter/sort/pagination
  list: (params = {}) =>
    api.get('/items', { params }),

  // Single item
  get: (id) =>
    api.get(`/items/${id}`),

  // Create — uses FormData to support image upload
  create: (data) =>
    api.post('/items', toFormData(data), {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Update — uses FormData to support image upload
  update: (id, data) =>
    api.put(`/items/${id}`, toFormData(data), {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  // Delete
  delete: (id) =>
    api.delete(`/items/${id}`),

  // Dashboard stats
  stats: () =>
    api.get('/items/stats'),

  // Barcode lookup
  barcode: (code) =>
    api.get(`/items/barcode/${encodeURIComponent(code)}`),

  // CSV export — returns blob
  exportCSV: () =>
    api.get('/items/export', { responseType: 'blob' }),
}

// ── Helper: convert plain object → FormData ───────────────────
// Required for multipart/form-data (image upload)
function toFormData(data) {
  const fd = new FormData()
  Object.entries(data).forEach(([key, val]) => {
    if (val === undefined || val === null) return
    // File objects go straight in; everything else as string
    if (val instanceof File) {
      fd.append(key, val)
    } else {
      fd.append(key, String(val))
    }
  })
  return fd
}
