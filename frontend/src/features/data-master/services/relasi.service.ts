import api from '@/api/axios'

export interface RelasiGuruMapel {
  guru_id: number
  mapel_id: number
  tingkatan: number
  durasi: number
}

export const RelasiService = {
  getAll: async (): Promise<RelasiGuruMapel[]> => {
    const response = await api.get('/relasi-guru-mapel')
    return response.data || []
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
