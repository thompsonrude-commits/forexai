import axios from 'axios'

// All API calls go to Next.js API routes (same domain — no separate backend needed)
const api = axios.create({ baseURL: '/api' })

export const forexApi = {
  getPairs:    ()                                      => api.get('/forex/pairs'),
  getQuote:    (symbol: string)                        => api.get(`/forex/quote/${encodeURIComponent(symbol)}`),
  getChart:    (symbol: string, interval = 'daily')    => api.get(`/forex/chart/${encodeURIComponent(symbol)}`, { params: { interval } }),
  getForecast: (symbol: string)                        => api.get(`/forex/forecast/${encodeURIComponent(symbol)}`),
  getAnalysis: (symbol: string)                        => api.get(`/forex/analysis/${encodeURIComponent(symbol)}`),
}

export const watchlistApi = {
  get:    ()                => Promise.resolve({ data: { watchlist: [] } }),
  add:    (symbol: string)  => Promise.resolve({ data: { message: 'Added' } }),
  remove: (symbol: string)  => Promise.resolve({ data: { message: 'Removed' } }),
}

export const alertsApi = {
  get:    ()    => Promise.resolve({ data: { alerts: [] } }),
  create: (...args: any[]) => Promise.resolve({ data: { message: 'Created' } }),
  delete: (id: number) => Promise.resolve({ data: { message: 'Deleted' } }),
}

export default api
