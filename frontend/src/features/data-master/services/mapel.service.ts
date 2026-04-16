import api from '@/api/axios'

export interface Mapel {
  mapel_id: number
  kode_mapel: string
  nama_mapel: string
  mgmp: string
  jam_per_minggu: number
}

export const MapelService = {
  getAll: async (): Promise<Mapel[]> => {
    const response = await api.get('/mapel')
    return response.data || []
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
