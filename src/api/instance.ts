import axios from 'axios'
import { authRef } from './authRef'

const instance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  responseType: 'json',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

instance.interceptors.request.use((config) => {
  if (authRef.token) {
    config.headers.Authorization = `Bearer ${authRef.token}`
  }
  return config
})

// refresh logic
let isRefreshing = false
let failedQueue: { resolve: (value: unknown) => void; reject: (reason?: unknown) => void }[] = []

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error)
    else prom.resolve(token)
  })
  failedQueue = []
}

instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (!error.response) return Promise.reject(error)
    if (originalRequest.url.includes('/auth/refresh')) {
      return Promise.reject(error)
    }

    if ((error.response.status === 401 || error.response.status === 403) && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers['Authorization'] = `Bearer ${token}`
            return instance(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const res = await instance.post('/auth/refresh')
        const newToken = res.data?.accessToken

        if (newToken) {
          authRef.setToken(newToken) // lưu lại
        }

        processQueue(null, newToken)
        originalRequest.headers['Authorization'] = `Bearer ${newToken}`
        return instance(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        window.location.href = '/dang-nhap'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)

export default instance
