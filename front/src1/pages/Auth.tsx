import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { login, register } from '../api/auth'
import { saveTokens } from '../api/client'
import FormField from '../components/FormField'

const loginSchema = z.object({
    email: z.string().email('Введите корректный email'),
    password: z.string().min(1, 'Введите пароль')
})

const registerSchema = z.object({
    name: z.string().min(1, 'Введите имя'),
    email: z.string().email('Введите корректный email'),
    password: z.string().min(6, 'Минимум 6 символов')
})

type LoginForm = z.infer<typeof loginSchema>
type RegisterForm = z.infer<typeof registerSchema>

export default function Auth({ mode }: { mode: 'login' | 'register' }) {
    const [error, setError] = useState('')
    const navigate = useNavigate()
    const { t } = useTranslation()
    const isRegister = mode === 'register'

    const loginForm = useForm<LoginForm>({
        resolver: zodResolver(loginSchema)
    })

    const registerForm = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema)
    })

    const mutation = useMutation({
        mutationFn: (values: LoginForm | RegisterForm) => {
            if (isRegister) return register(values as RegisterForm)
            return login(values as LoginForm)
        },
        onSuccess: (data) => {
            saveTokens(data.accessToken, data.refreshToken)
            navigate('/')
        },
        onError: (err: any) => {
            setError(err.response?.data?.message || 'Не удалось выполнить запрос')
        }
    })

    async function submitLogin(values: LoginForm) {
        setError('')
        await mutation.mutateAsync(values)
    }

    async function submitRegister(values: RegisterForm) {
        setError('')
        await mutation.mutateAsync(values)
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="brand auth-brand">
                    <div className="brand-icon">A</div>
                    <div><h2>ADL 5:8</h2><span>SMART DEBT MANAGEMENT</span></div>
                </div>
                <p className="eyebrow">YOUR FINANCE WORKSPACE</p>
                <h1>{isRegister ? t('createAccount') : t('enter')}</h1>
                <p className="muted">{isRegister ? 'Зарегистрируйтесь, чтобы вести учёт долгов.' : 'Войдите, чтобы продолжить работу.'}</p>

                {isRegister ? (
                    <form onSubmit={registerForm.handleSubmit(submitRegister)} className="form">
                        <FormField label={t('name')} error={registerForm.formState.errors.name?.message}>
                            <input {...registerForm.register('name')} placeholder="Your name" />
                        </FormField>
                        <FormField label={t('email')} error={registerForm.formState.errors.email?.message}>
                            <input {...registerForm.register('email')} placeholder="name@example.com" />
                        </FormField>
                        <FormField label={t('password')} error={registerForm.formState.errors.password?.message}>
                            <input type="password" {...registerForm.register('password')} placeholder="••••••••" />
                        </FormField>
                        {error && <p className="error-message">{error}</p>}
                        <button className="btn primary full" disabled={mutation.isPending}>{mutation.isPending ? t('loading') : t('register')}</button>
                    </form>
                ) : (
                    <form onSubmit={loginForm.handleSubmit(submitLogin)} className="form">
                        <FormField label={t('email')} error={loginForm.formState.errors.email?.message}>
                            <input {...loginForm.register('email')} placeholder="name@example.com" />
                        </FormField>
                        <FormField label={t('password')} error={loginForm.formState.errors.password?.message}>
                            <input type="password" {...loginForm.register('password')} placeholder="••••••••" />
                        </FormField>
                        {error && <p className="error-message">{error}</p>}
                        <button className="btn primary full" disabled={mutation.isPending}>{mutation.isPending ? t('loading') : t('login')}</button>
                    </form>
                )}

                <p className="auth-switch">
                    {isRegister ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}
                    {' '}
                    <Link to={isRegister ? '/login' : '/register'}>{isRegister ? t('login') : t('register')}</Link>
                </p>
            </div>
        </div>
    )
}
