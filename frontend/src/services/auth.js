import api from './api'

const TOKEN_KEY = 'hr_token'
const USER_KEY = 'hr_user'

function emitAuthChange() {
  window.dispatchEvent(new CustomEvent('authChanged'))
}

export const authService = {
  async login(username, password) {
    const res = await api.post('/auth/login', { username, password })
    const { token, user } = res.data
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    emitAuthChange()
    return user
  },
  logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    emitAuthChange()
  },
  getToken() { return localStorage.getItem(TOKEN_KEY) },
  getUser() { const u = localStorage.getItem(USER_KEY); return u ? JSON.parse(u) : null },
  isAuthenticated() { return !!localStorage.getItem(TOKEN_KEY) }
}
