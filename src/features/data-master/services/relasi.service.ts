import api from '@/api/axios'

export interface RelasiGuruMapel {
  guru_id: number
  mapel_id: number
  tingkatan: number
  durasi: number
}

import { PaginatedResult } from '@/api/types'

export const RelasiService = {
  getAll: async (page = 1, per_page = 10, q = ""): Promise<PaginatedResult<RelasiGuruMapel>> => {
    const response = await api.get('/relasi-guru-mapel', { params: { page, per_page, q: q || undefined } })
    return response as any
  },

  create: async (data: RelasiGuruMapel): Promise<RelasiGuruMapel> => {
    const response = await api.post('/relasi-guru-mapel', data)
    return response.data
  },

  delete: async (guru_id: number, mapel_id: number, tingkatan: number): Promise<void> => {
    await api.delete('/relasi-guru-mapel', {
      params: { guru_id, mapel_id, tingkatan }
    })
  },
}
