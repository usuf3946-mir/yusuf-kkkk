import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Folder, Plus, Pencil, Trash2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { addFolder, deleteFolder, editFolder, getFolders } from '../api/data'
import type { Folder as FolderType } from '../types'

const schema = z.object({
    name: z.string().min(1, 'Введите название'),
    color: z.string().optional()
})
type Values = z.infer<typeof schema>

export default function Folders() {
    const [selected, setSelected] = useState<FolderType | null>(null)
    const [open, setOpen] = useState(false)
    const queryClient = useQueryClient()
    const { t } = useTranslation()
    const folders = useQuery({ queryKey: ['folders'], queryFn: getFolders })
    const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', color: '#64748b' } })

    const save = useMutation({
        mutationFn: (values: Values) => selected ? editFolder(selected.id, values) : addFolder(values),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['folders'] })
            queryClient.invalidateQueries({ queryKey: ['contacts'] })
            setOpen(false)
            setSelected(null)
            form.reset()
        }
    })
    const remove = useMutation({
        mutationFn: deleteFolder,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['folders'] })
            queryClient.invalidateQueries({ queryKey: ['contacts'] })
        }
    })

    function openForm(folder?: FolderType) {
        setSelected(folder || null)
        form.reset(folder ? { name: folder.name, color: folder.color || '#64748b' } : { name: '', color: '#64748b' })
        setOpen(true)
    }

    return (
        <div>
            <div className="page-heading"><div><p className="eyebrow">ORGANIZATION</p><h1>{t('folders')}</h1><p className="muted">Разделяйте контакты по группам.</p></div><button className="btn primary" onClick={() => openForm()}><Plus size={18} />{t('add')}</button></div>
            <div className="folder-grid">
                {folders.data?.map((folder) => (
                    <div className="folder-card" key={folder.id}>
                        <div className="folder-top"><div className="folder-icon" style={{ background: folder.color || '#64748b' }}><Folder size={23} /></div><div className="actions"><button className="icon-btn" onClick={() => openForm(folder)}><Pencil size={16} /></button><button className="icon-btn danger" onClick={() => { if (confirm('Удалить папку?')) remove.mutate(folder.id) }}><Trash2 size={16} /></button></div></div>
                        <h3>{folder.name}</h3><p className="muted">ADL 5:8 · Folder</p>
                    </div>
                ))}
                {!folders.isLoading && !folders.data?.length && <p className="empty">{t('empty')}</p>}
            </div>
            {open && <div className="modal-bg"><form className="modal" onSubmit={form.handleSubmit((values) => save.mutate(values))}>
                <div className="modal-head"><h2>{selected ? t('edit') : t('add')} {t('folders').toLowerCase()}</h2><button type="button" className="icon-btn" onClick={() => setOpen(false)}><X size={18} /></button></div>
                <label className="field"><span>{t('name')}</span><input {...form.register('name')} />{form.formState.errors.name && <small className="field-error">{form.formState.errors.name.message}</small>}</label>
                <label className="field"><span>Цвет</span><input type="color" {...form.register('color')} /></label>
                <div className="modal-actions"><button type="button" className="btn secondary" onClick={() => setOpen(false)}>{t('cancel')}</button><button className="btn primary" disabled={save.isPending}>{t('save')}</button></div>
            </form></div>}
        </div>
    )
}
