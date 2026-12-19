export type User = {
    id: string
    name: string
    email: string
    created_at: string
}

export type Tokens = {
    accessToken: string
    refreshToken: string
}

export type AuthResponse = {
    user: User
} & Tokens

export type Contact = {
    id: string
    user_id: string
    folder_id: string | null
    name: string
    phone: string | null
    email: string | null
    note: string | null
    created_at: string
    updated_at: string
}

export type Folder = {
    id: string
    user_id: string
    name: string
    color: string | null
    created_at: string
}

export type Debt = {
    id: string
    user_id: string
    contact_id: string
    direction: 'they_owe_me' | 'i_owe_them'
    amount: number
    currency: string
    description: string | null
    due_date: string | null
    status: 'pending' | 'partial' | 'paid'
    created_at: string
    updated_at: string
}

export type Payment = {
    id: string
    debt_id: string
    user_id: string
    amount: number
    note: string | null
    paid_at: string
}

export type Dashboard = {
    totals: {
        they_owe_me: number
        i_owe_them: number
    }
    outstanding: {
        they_owe_me: number
        i_owe_them: number
        net_balance: number
    }
    counts: {
        pending: number
        partial: number
        paid: number
        total: number
    }
    contacts_count: number
    upcoming_due: Array<{
        id: string
        amount: number
        currency: string
        direction: 'they_owe_me' | 'i_owe_them'
        due_date: string
        status: 'pending' | 'partial' | 'paid'
        contact_name: string
    }>
}
