import { api } from './client'
import type { AuthResponse, User } from '../types'

export async function login(body: { email: string; password: string }) {
    const { data } = await api.post<AuthResponse>('/auth/login', body)
    return data
}

export async function register(body: { name: string; email: string; password: string }) {
    const { data } = await api.post<AuthResponse>('/auth/register', body)
    return data
}

export async function getMe() {
    const { data } = await api.get<User>('/users/me')
    return data
}

export async function updateMe(name: string) {
    const { data } = await api.patch<User>('/users/me', { name })
    return data
}

export async function logout(refreshToken: string) {
    await api.post('/auth/logout', { refreshToken })
}
