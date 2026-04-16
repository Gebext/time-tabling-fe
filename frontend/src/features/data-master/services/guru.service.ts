import api from '@/api/axios'

export interface Guru {
  guru_id: number
  kode_guru: string
  nama_guru: string
}

export const GuruService = {
  getAll: async (): Promise<Guru[]> => {
    const response = await api.get('/guru')
    return response.data || []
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
