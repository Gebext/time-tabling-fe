import api from '@/api/axios'

export interface Mapel {
  mapel_id: number
  kode_mapel: string
  nama_mapel: string
  mgmp: string
  jam_per_minggu: number
}

import { PaginatedResult } from '@/api/types'

export const MapelService = {
  getAll: async (page = 1, per_page = 10, q = ""): Promise<PaginatedResult<Mapel>> => {
    const response = await api.get('/mapel', { params: { page, per_page, q: q || undefined } })
    return response as any
  },

  create: async (data: Omit<Mapel, 'mapel_id'>): Promise<Mapel> => {
    const response = await api.post('/mapel', data)
    return response.data
  },

  update: async (id: number, data: Partial<Mapel>): Promise<Mapel> => {
    const response = await api.put(`/mapel/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/mapel/${id}`)
  },
}
