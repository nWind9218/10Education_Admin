import axios from 'axios'

const instance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  responseType: 'json',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

// Better Auth uses cookie-based session, no JWT Bearer needed
// withCredentials: true above ensures cookie is sent automatically

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    // On 401/403, redirect to login if session invalid
    if (error.response?.status === 401 || error.response?.status === 403) {
      const currentPath = window.location.pathname
      if (!currentPath.includes('/dang-nhap')) {
        window.location.href = '/dang-nhap'
      }
    }
    return Promise.reject(error)
  },
)

export default instance
