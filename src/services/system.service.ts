import api from '@/api/axios'

export const SystemService = {
  checkHealth: async (): Promise<boolean> => {
    try {
      await api.get('/guru', { timeout: 2000 })
      return true
    } catch (error) {
      return false
    }
  }
}
