import axios from 'axios'
import { authKeys } from '@/features/auth/api/query-keys'
import { clearAuthToken, getAuthToken } from '@/lib/auth-token'
import { queryClient } from '@/lib/query-client'

const baseURL = import.meta.env.VITE_API_URL ?? '/api'

export const apiClient = axios.create({
  baseURL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
      const contentType = error.response.headers['content-type']
      if (
        typeof contentType === 'string' &&
        contentType.includes('application/json')
      ) {
        try {
          const text = await error.response.data.text()
          error.response.data = JSON.parse(text) as unknown
        } catch {
          // Keep original blob if parsing fails.
        }
      }
    }

    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearAuthToken()
      queryClient.removeQueries({ queryKey: authKeys.all })
    }
    return Promise.reject(error)
  },
)
