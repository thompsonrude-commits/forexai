// Auth removed — app runs without authentication
export const useAuthStore = () => ({
  isAuthenticated: false,
  username: null,
  init: () => {},
  login: async () => {},
  register: async () => {},
  logout: () => {},
})
