import api from '@/api/axios'

export interface Kelas {
  kelas_id: number
  nama_kelas: string
  tingkatan: number
}

export const KelasService = {
  getAll: async (): Promise<Kelas[]> => {
    const response = await api.get('/kelas')
    return response.data || []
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
