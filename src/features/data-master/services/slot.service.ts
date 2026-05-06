import api from '@/api/axios'

export interface Slot {
  slot_id: number
  hari: string
  jam_mulai: string
  jam_selesai: string
}

import { PaginatedResult } from '@/api/types'

export const SlotService = {
  getAll: async (page = 1, per_page = 10, q = ""): Promise<PaginatedResult<Slot>> => {
    const response = await api.get('/slot', { params: { page, per_page, q: q || undefined } })
    return response as any
  },

  create: async (data: Omit<Slot, 'slot_id'>): Promise<Slot> => {
    const response = await api.post('/slot', data)
    return response.data
  },

  update: async (id: number, data: Partial<Slot>): Promise<Slot> => {
    const response = await api.put(`/slot/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/slot/${id}`)
  },
}
