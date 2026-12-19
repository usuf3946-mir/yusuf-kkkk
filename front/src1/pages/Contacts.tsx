import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { addContact, deleteContact, editContact, getContacts, getFolders } from '../api/data'
import type { Contact } from '../types'

const schema = z.object({
    name: z.string().min(1, 'Введите имя'),
    phone: z.string().optional(),
    email: z.union([z.string().email('Некорректный email'), z.literal('')]).optional(),
    note: z.string().optional(),
    folder_id: z.string().optional()
})
type FormValues = z.infer<typeof schema>

export default function Contacts() {
    const [selected, setSelected] = useState<Contact | null>(null)
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState('')
    const queryClient = useQueryClient()
    const { t } = useTranslation()
    const contacts = useQuery({ queryKey: ['contacts'], queryFn: getContacts })
    const folders = useQuery({ queryKey: ['folders'], queryFn: getFolders })

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { name: '', phone: '', email: '', note: '', folder_id: '' }
    })

    const save = useMutation({
        mutationFn: (values: FormValues) => {
            const body = {
                ...values,
                phone: values.phone || undefined,
                email: values.email || undefined,
                note: values.note || undefined,
                folder_id: values.folder_id || undefined
            }
            return selected ? editContact(selected.id, body) : addContact(body)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['contacts'] })
            setOpen(false)
            setSelected(null)
            form.reset()
        }
    })

    const remove = useMutation({
        mutationFn: deleteContact,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contacts'] })
    })

    function openForm(contact?: Contact) {
        setSelected(contact || null)
        form.reset(contact ? {
            name: contact.name,
            phone: contact.phone || '',
            email: contact.email || '',
            note: contact.note || '',
            folder_id: contact.folder_id || ''
        } : { name: '', phone: '', email: '', note: '', folder_id: '' })
        setOpen(true)
    }

    const filtered = contacts.data?.filter((contact) =>
        contact.name.toLowerCase().includes(search.toLowerCase()) ||
        (contact.phone || '').includes(search)
    )

    return (
        <div>
            <div className="page-heading">
                <div><p className="eyebrow">MANAGEMENT</p><h1>{t('contacts')}</h1><p className="muted">Люди, с которыми связаны ваши долги.</p></div>
                <button className="btn primary" onClick={() => openForm()}><Plus size={18} />{t('add')}</button>
            </div>

            <div className="toolbar"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск контакта..." /></div>
            <div className="table-wrap">
                <table>
                    <thead><tr><th>{t('name')}</th><th>{t('phone')}</th><th>{t('email')}</th><th>{t('folder')}</th><th>{t('actions')}</th></tr></thead>
                    <tbody>
                        {contacts.isLoading && <tr><td colSpan={5} className="empty">{t('loading')}</td></tr>}
                        {filtered?.map((contact) => (
                            <tr key={contact.id}>
                                <td><div className="person"><span className="avatar">{contact.name.charAt(0).toUpperCase()}</span><b>{contact.name}</b></div></td>
                                <td>{contact.phone || '—'}</td><td>{contact.email || '—'}</td>
                                <td>{folders.data?.find((folder) => folder.id === contact.folder_id)?.name || '—'}</td>
                                <td><div className="actions"><button className="icon-btn" onClick={() => openForm(contact)}><Pencil size={16} /></button><button className="icon-btn danger" onClick={() => { if (confirm('Удалить контакт?')) remove.mutate(contact.id) }}><Trash2 size={16} /></button></div></td>
                            </tr>
                        ))}
                        {!contacts.isLoading && !filtered?.length && <tr><td colSpan={5} className="empty">{t('empty')}</td></tr>}
                    </tbody>
                </table>
            </div>

            {open && <div className="modal-bg"><form className="modal" onSubmit={form.handleSubmit((values) => save.mutate(values))}>
                <div className="modal-head"><h2>{selected ? t('edit') : t('add')} {t('contacts').toLowerCase()}</h2><button type="button" className="icon-btn" onClick={() => setOpen(false)}><X size={18} /></button></div>
                <label className="field"><span>{t('name')}</span><input {...form.register('name')} />{form.formState.errors.name && <small className="field-error">{form.formState.errors.name.message}</small>}</label>
                <label className="field"><span>{t('phone')}</span><input {...form.register('phone')} /></label>
                <label className="field"><span>{t('email')}</span><input {...form.register('email')} />{form.formState.errors.email && <small className="field-error">{form.formState.errors.email.message}</small>}</label>
                <label className="field"><span>{t('folder')}</span><select {...form.register('folder_id')}><option value="">Без папки</option>{folders.data?.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</select></label>
                <label className="field"><span>{t('note')}</span><textarea {...form.register('note')} rows={3} /></label>
                <div className="modal-actions"><button type="button" className="btn secondary" onClick={() => setOpen(false)}>{t('cancel')}</button><button className="btn primary" disabled={save.isPending}>{save.isPending ? t('loading') : t('save')}</button></div>
            </form></div>}
        </div>
    )
}
