import api from '@/api/axios'

export interface WaliKelas {
  guru_id: number
  kelas_id: number
}

export const WaliKelasService = {
  getAll: async (): Promise<WaliKelas[]> => {
    const response = await api.get('/wali-kelas')
    return response.data || []
  },

  create: async (data: WaliKelas): Promise<WaliKelas> => {
    const response = await api.post('/wali-kelas', data)
    return response.data
  },

  delete: async (guru_id: number): Promise<void> => {
    await api.delete(`/wali-kelas/${guru_id}`)
  },
}
