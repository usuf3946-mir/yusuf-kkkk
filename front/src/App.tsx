import { useEffect } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import Protected from './components/Protected'
import Layout from './components/Layout'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Contacts from './pages/Contacts'
import Debts from './pages/Debts'
import Folders from './pages/Folders'
import Profile from './pages/Profile'

function AuthListener() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    useEffect(() => {
        function handleLogout() {
            queryClient.clear()
            navigate('/login')
        }

        window.addEventListener('auth:logout', handleLogout)
        return () => window.removeEventListener('auth:logout', handleLogout)
    }, [navigate, queryClient])

    return null
}

export default function App() {
    return (
        <>
            <AuthListener />
            <Routes>
                <Route path="/login" element={<Auth mode="login" />} />
                <Route path="/register" element={<Auth mode="register" />} />
                <Route element={<Protected />}>
                    <Route element={<Layout />}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/contacts" element={<Contacts />} />
                        <Route path="/debts" element={<Debts />} />
                        <Route path="/folders" element={<Folders />} />
                        <Route path="/profile" element={<Profile />} />
                    </Route>
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    )
}
