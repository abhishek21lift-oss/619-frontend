// ─────────────────────────────────────────────────────────────
//  hooks/useItems.js  —  React Query wrappers for items API
// ─────────────────────────────────────────────────────────────
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { itemsApi } from '../api/items.js'
import toast from 'react-hot-toast'

// ── Query keys ────────────────────────────────────────────────
export const KEYS = {
  items:  params => ['items', params],
  item:   id     => ['items', id],
  stats:  ()     => ['stats'],
}

// ── List items with filters ───────────────────────────────────
export function useItems(params = {}) {
  return useQuery({
    queryKey: KEYS.items(params),
    queryFn:  () => itemsApi.list(params).then(r => r.data),
  })
}

// ── Dashboard stats ───────────────────────────────────────────
export function useStats() {
  return useQuery({
    queryKey: KEYS.stats(),
    queryFn:  () => itemsApi.stats().then(r => r.data.data),
  })
}

// ── Create item ───────────────────────────────────────────────
export function useCreateItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: data => itemsApi.create(data).then(r => r.data.data),
    onSuccess: item => {
      qc.invalidateQueries({ queryKey: ['items'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
      toast.success(`"${item.name}" added ✓`)
    },
    onError: err => {
      toast.error(err.response?.data?.message || 'Failed to create item')
    },
  })
}

// ── Update item ───────────────────────────────────────────────
export function useUpdateItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => itemsApi.update(id, data).then(r => r.data.data),
    onSuccess: item => {
      qc.invalidateQueries({ queryKey: ['items'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
      toast.success(`"${item.name}" updated ✓`)
    },
    onError: err => {
      toast.error(err.response?.data?.message || 'Failed to update item')
    },
  })
}

// ── Delete item ───────────────────────────────────────────────
export function useDeleteItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: id => itemsApi.delete(id).then(r => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['items'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
      toast.success('Item deleted')
    },
    onError: err => {
      toast.error(err.response?.data?.message || 'Failed to delete item')
    },
  })
}

// ── Quick qty increment (for barcode scan) ────────────────────
export function useIncrementQty() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, quantity }) => itemsApi.update(id, { quantity }).then(r => r.data.data),
    onSuccess: item => {
      qc.invalidateQueries({ queryKey: ['items'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
      toast.success(`+1 → ${item.name} (${item.quantity} ${item.unit || ''})`)
    },
    onError: err => {
      toast.error(err.response?.data?.message || 'Update failed')
    },
  })
}

// ── CSV export (triggers browser download) ────────────────────
export function useExportCSV() {
  return useMutation({
    mutationFn: async () => {
      const res = await itemsApi.exportCSV()
      const url = URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }))
      const a   = document.createElement('a')
      a.href     = url
      a.download = `619_inventory_${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
    },
    onSuccess: () => toast.success('CSV exported ✓'),
    onError:   () => toast.error('Export failed'),
  })
}
