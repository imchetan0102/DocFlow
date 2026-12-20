
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Keep tokens in memory
let accessToken = sessionStorage.getItem('accessToken') || ''
let refreshToken = sessionStorage.getItem('refreshToken') || ''

// Save tokens after login
export const setAuthTokens = (access, refresh) => {
  accessToken = access
  refreshToken = refresh

  sessionStorage.setItem('accessToken', access)
  sessionStorage.setItem('refreshToken', refresh)
}

// Clear tokens after logout
export const clearAuthTokens = () => {
  accessToken = ''
  refreshToken = ''

  sessionStorage.removeItem('accessToken')
  sessionStorage.removeItem('refreshToken')
}

// Attach access token to API requests
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

// Automatically refresh expired access tokens
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      refreshToken &&
      !originalRequest.url?.includes('/api/token/')
    ) {
      originalRequest._retry = true

      try {
        const response = await axios.post(
          `${api.defaults.baseURL}/api/token/refresh/`,
          { refresh: refreshToken }
        )

        accessToken = response.data.access
        sessionStorage.setItem('accessToken', accessToken)

        originalRequest.headers.Authorization = `Bearer ${accessToken}`

        return api(originalRequest)
      } catch (refreshError) {
        clearAuthTokens()
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default api