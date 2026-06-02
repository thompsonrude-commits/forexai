import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth
export const authApi = {
  login: (username: string, password: string) =>
    api.post('/auth/login', new URLSearchParams({ username, password }), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }),
  register: (email: string, username: string, password: string) =>
    api.post('/auth/register', { email, username, password }),
  me: () => api.get('/auth/me'),
}

// Forex
export const forexApi = {
  getPairs: () => api.get('/forex/pairs'),
  getQuote: (symbol: string) => api.get(`/forex/quote/${symbol}`),
  getChart: (symbol: string, interval = 'daily', outputsize = 'compact') =>
    api.get(`/forex/chart/${symbol}`, { params: { interval, outputsize } }),
  getForecast: (symbol: string) => api.get(`/forex/forecast/${symbol}`),
  getAnalysis: (symbol: string) => api.get(`/forex/analysis/${symbol}`),
}

// Watchlist
export const watchlistApi = {
  get: () => api.get('/watchlist/'),
  add: (symbol: string) => api.post('/watchlist/', { symbol }),
  remove: (symbol: string) => api.delete(`/watchlist/${symbol}`),
}

// Alerts
export const alertsApi = {
  get: () => api.get('/alerts/'),
  create: (symbol: string, alert_type: string, threshold?: number) =>
    api.post('/alerts/', { symbol, alert_type, threshold }),
  delete: (id: number) => api.delete(`/alerts/${id}`),
}

export default api
