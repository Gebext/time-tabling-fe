import api from '@/api/axios'

export interface Guru {
  guru_id: number
  kode_guru: string
  nama_guru: string
}

import { PaginatedResult } from '@/api/types'

export const GuruService = {
  getAll: async (page = 1, per_page = 10, q = ""): Promise<PaginatedResult<Guru>> => {
    const response = await api.get('/guru', { params: { page, per_page, q: q || undefined } })
    return response as any // axios interceptor returns the data object, which matches PaginatedResult
  },

  getById: async (id: number): Promise<Guru | null> => {
    const response = await api.get(`/guru/${id}`)
    return response.data || null
  },

  create: async (data: Omit<Guru, 'guru_id'>): Promise<Guru> => {
    const response = await api.post('/guru', data)
    return response.data
  },

  update: async (id: number, data: Partial<Guru>): Promise<Guru> => {
    const response = await api.put(`/guru/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/guru/${id}`)
  },
}
