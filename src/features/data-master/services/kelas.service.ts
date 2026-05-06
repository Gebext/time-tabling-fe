import api from '@/api/axios'

export interface Kelas {
  kelas_id: number
  nama_kelas: string
  tingkatan: number
}

import { PaginatedResult } from '@/api/types'

export const KelasService = {
  getAll: async (page = 1, per_page = 10, q = ""): Promise<PaginatedResult<Kelas>> => {
    const response = await api.get('/kelas', { params: { page, per_page, q: q || undefined } })
    return response as any
  },

  create: async (data: Omit<Kelas, 'kelas_id'>): Promise<Kelas> => {
    const response = await api.post('/kelas', data)
    return response.data
  },

  update: async (id: number, data: Partial<Kelas>): Promise<Kelas> => {
    const response = await api.put(`/kelas/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/kelas/${id}`)
  },
}
