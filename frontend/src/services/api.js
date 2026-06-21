import axios from 'axios'
import { authService } from './auth'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const token = authService.getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle unauthorized responses globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response && err.response.status === 401) {
      // notify listeners to update UI and clear auth
      window.dispatchEvent(new CustomEvent('authChanged'))
      try { localStorage.removeItem('hr_token'); localStorage.removeItem('hr_user') } catch (e) {}
      // redirect to login page
      if (typeof window !== 'undefined') window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
