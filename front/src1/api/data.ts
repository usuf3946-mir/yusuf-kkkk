import { api } from './client'
import type { Contact, Debt, Folder, Payment, Dashboard } from '../types'

export async function getContacts(folder_id?: string) {
    const { data } = await api.get<Contact[]>('/contacts', {
        params: folder_id ? { folder_id } : {}
    })
    return data
}

export async function addContact(body: {
    name: string
    phone?: string
    email?: string
    note?: string
    folder_id?: string
}) {
    const { data } = await api.post<Contact>('/contacts', body)
    return data
}

export async function editContact(id: string, body: Partial<Contact>) {
    const { data } = await api.patch<Contact>(`/contacts/${id}`, body)
    return data
}

export async function deleteContact(id: string) {
    await api.delete(`/contacts/${id}`)
}

export async function getFolders() {
    const { data } = await api.get<Folder[]>('/folders')
    return data
}

export async function addFolder(body: { name: string; color?: string }) {
    const { data } = await api.post<Folder>('/folders', body)
    return data
}

export async function editFolder(id: string, body: { name?: string; color?: string }) {
    const { data } = await api.patch<Folder>(`/folders/${id}`, body)
    return data
}

export async function deleteFolder(id: string) {
    await api.delete(`/folders/${id}`)
}

export async function getDebts() {
    const { data } = await api.get<Debt[]>('/debts')
    return data
}

export async function addDebt(body: {
    contact_id: string
    direction: 'they_owe_me' | 'i_owe_them'
    amount: number
    currency: string
    description?: string
    due_date?: string
}) {
    const { data } = await api.post<Debt>('/debts', body)
    return data
}

export async function editDebt(id: string, body: Partial<Debt>) {
    const { data } = await api.patch<Debt>(`/debts/${id}`, body)
    return data
}

export async function deleteDebt(id: string) {
    await api.delete(`/debts/${id}`)
}

export async function getPayments(id: string) {
    const { data } = await api.get<Payment[]>(`/debts/${id}/payments`)
    return data
}

export async function addPayment(id: string, body: { amount: number; note?: string }) {
    const { data } = await api.post(`/debts/${id}/payments`, body)
    return data
}

export async function getDashboard() {
    const { data } = await api.get<Dashboard>('/dashboard/summary')
    return data
}
