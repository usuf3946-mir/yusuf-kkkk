import axios, { type InternalAxiosRequestConfig } from 'axios'

declare module 'axios' {
    interface InternalAxiosRequestConfig {
        _retry?: boolean
    }
}

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export const api = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json'
    }
})

const refreshApi = axios.create({
    baseURL
})

let isRefreshing = false
let requests: Array<(token: string | null) => void> = []

function setAccessToken(token: string | null) {
    if (token) {
        localStorage.setItem('accessToken', token)
    } else {
        localStorage.removeItem('accessToken')
    }
}

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken')

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config as InternalAxiosRequestConfig | undefined

        if (
            error.response?.status !== 401 ||
            originalRequest?._retry ||
            originalRequest?.url?.includes('/auth/login') ||
            originalRequest?.url?.includes('/auth/register') ||
            originalRequest?.url?.includes('/auth/refresh')
        ) {
            return Promise.reject(error)
        }

        if (!originalRequest) return Promise.reject(error)
        originalRequest._retry = true

        const refreshToken = localStorage.getItem('refreshToken')

        if (!refreshToken) {
            setAccessToken(null)
            localStorage.removeItem('refreshToken')
            window.dispatchEvent(new Event('auth:logout'))
            return Promise.reject(error)
        }

        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                requests.push((token) => {
                    if (!token) {
                        reject(error)
                        return
                    }

                    originalRequest.headers.set('Authorization', `Bearer ${token}`)
                    resolve(api(originalRequest))
                })
            })
        }

        isRefreshing = true

        try {
            const { data } = await refreshApi.post('/auth/refresh', { refreshToken })

            setAccessToken(data.accessToken)
            localStorage.setItem('refreshToken', data.refreshToken)

            requests.forEach((callback) => callback(data.accessToken))
            requests = []

            originalRequest.headers.set('Authorization', `Bearer ${data.accessToken}`)
            return api(originalRequest)
        } catch (refreshError) {
            setAccessToken(null)
            localStorage.removeItem('refreshToken')
            requests.forEach((callback) => callback(null))
            requests = []
            window.dispatchEvent(new Event('auth:logout'))
            return Promise.reject(refreshError)
        } finally {
            isRefreshing = false
        }
    }
)

export function saveTokens(accessToken: string, refreshToken: string) {
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
}

export function clearTokens() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
}
