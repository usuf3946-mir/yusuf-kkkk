import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { getMe, updateMe } from '../api/auth'
import { useTranslation } from 'react-i18next'

const schema = z.object({ name: z.string().min(1, 'Введите имя').max(120) })
type Values = z.infer<typeof schema>

export default function Profile() {
    const { t } = useTranslation()
    const queryClient = useQueryClient()
    const profile = useQuery({ queryKey: ['me'], queryFn: getMe })
    const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '' } })

    useEffect(() => {
        if (profile.data) form.reset({ name: profile.data.name })
    }, [profile.data, form])

    const save = useMutation({
        mutationFn: (values: Values) => updateMe(values.name),
        onSuccess: (data) => queryClient.setQueryData(['me'], data)
    })

    return (
        <div>
            <div className="page-heading"><div><p className="eyebrow">ACCOUNT</p><h1>{t('profile')}</h1><p className="muted">Управление личными данными.</p></div></div>
            <div className="profile-card">
                <div className="profile-avatar">{profile.data?.name?.charAt(0).toUpperCase() || 'U'}</div>
                <h2>{profile.data?.name || '...'}</h2><p className="muted">{profile.data?.email}</p>
                <form className="form profile-form" onSubmit={form.handleSubmit((values) => save.mutate(values))}>
                    <label className="field"><span>{t('name')}</span><input {...form.register('name')} />{form.formState.errors.name && <small className="field-error">{form.formState.errors.name.message}</small>}</label>
                    <label className="field"><span>{t('email')}</span><input value={profile.data?.email || ''} disabled /></label>
                    <button className="btn primary" disabled={save.isPending}>{save.isPending ? t('loading') : t('save')}</button>
                    {save.isSuccess && <p className="success-message">Профиль обновлён</p>}
                </form>
            </div>
        </div>
    )
}
