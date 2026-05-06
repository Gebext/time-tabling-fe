import api from '@/api/axios'

export interface WaliKelas {
  guru_id: number
  kelas_id: number
}

import { PaginatedResult } from '@/api/types'

export const WaliKelasService = {
  getAll: async (page = 1, per_page = 10, q = ""): Promise<PaginatedResult<WaliKelas>> => {
    const response = await api.get('/wali-kelas', { params: { page, per_page, q: q || undefined } })
    return response as any
  },

  create: async (data: WaliKelas): Promise<WaliKelas> => {
    const response = await api.post('/wali-kelas', data)
    return response.data
  },

  delete: async (guru_id: number): Promise<void> => {
    await api.delete(`/wali-kelas/${guru_id}`)
  },
}
