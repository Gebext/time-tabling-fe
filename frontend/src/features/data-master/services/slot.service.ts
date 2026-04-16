import api from '@/api/axios'

export interface Slot {
  slot_id: number
  hari: string
  jam_mulai: string
  jam_selesai: string
}

export const SlotService = {
  getAll: async (): Promise<Slot[]> => {
    const response = await api.get('/slot')
    return response.data || []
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
