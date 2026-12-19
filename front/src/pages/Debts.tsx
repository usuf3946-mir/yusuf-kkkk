import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2, X, CreditCard, Pencil } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { addDebt, addPayment, deleteDebt, editDebt, getContacts, getDebts, getPayments } from '../api/data'
import type { Debt } from '../types'

const debtSchema = z.object({
    contact_id: z.string().uuid('Выберите контакт'),
    direction: z.enum(['they_owe_me', 'i_owe_them']),
    amount: z.coerce.number().positive('Сумма должна быть больше 0'),
    currency: z.string().min(1, 'Укажите валюту'),
    description: z.string().optional(),
    due_date: z.string().optional()
})
const paymentSchema = z.object({
    amount: z.coerce.number().positive('Сумма должна быть больше 0'),
    note: z.string().optional()
})
type DebtFormInput = z.input<typeof debtSchema>
type DebtValues = z.output<typeof debtSchema>
type PaymentFormInput = z.input<typeof paymentSchema>
type PaymentValues = z.output<typeof paymentSchema>

export default function Debts() {
    const [open, setOpen] = useState(false)
    const [paymentDebt, setPaymentDebt] = useState<Debt | null>(null)
    const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null)
    const queryClient = useQueryClient()
    const { t } = useTranslation()
    const debts = useQuery({ queryKey: ['debts'], queryFn: getDebts })
    const contacts = useQuery({ queryKey: ['contacts'], queryFn: getContacts })

    const form = useForm<DebtFormInput, unknown, DebtValues>({
        resolver: zodResolver(debtSchema),
        defaultValues: { contact_id: '', direction: 'they_owe_me', amount: 0, currency: 'TJS', description: '', due_date: '' }
    })
    const paymentForm = useForm<PaymentFormInput, unknown, PaymentValues>({ resolver: zodResolver(paymentSchema), defaultValues: { amount: 0, note: '' } })

    const createDebt = useMutation({
        mutationFn: (values: DebtValues) => selectedDebt
            ? editDebt(selectedDebt.id, values)
            : addDebt(values),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['debts'] })
            queryClient.invalidateQueries({ queryKey: ['dashboard'] })
            setOpen(false)
            setSelectedDebt(null)
            form.reset()
        }
    })

    const remove = useMutation({
        mutationFn: deleteDebt,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['debts'] })
            queryClient.invalidateQueries({ queryKey: ['dashboard'] })
        }
    })

    const payment = useMutation({
        mutationFn: (values: PaymentValues) => addPayment(paymentDebt!.id, values),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['debts'] })
            queryClient.invalidateQueries({ queryKey: ['dashboard'] })
            queryClient.invalidateQueries({ queryKey: ['payments', paymentDebt?.id] })
            setPaymentDebt(null)
            paymentForm.reset()
        }
    })

    return (
        <div>
            <div className="page-heading"><div><p className="eyebrow">FINANCE</p><h1>{t('debts')}</h1><p className="muted">Контролируйте долги и поступающие платежи.</p></div><button className="btn primary" onClick={() => { setSelectedDebt(null); form.reset({ contact_id: '', direction: 'they_owe_me', amount: 0, currency: 'TJS', description: '', due_date: '' }); setOpen(true) }}><Plus size={18} />{t('add')}</button></div>
            <div className="table-wrap">
                <table>
                    <thead><tr><th>Контакт</th><th>{t('description')}</th><th>{t('amount')}</th><th>{t('direction')}</th><th>{t('status')}</th><th>{t('actions')}</th></tr></thead>
                    <tbody>
                        {debts.isLoading && <tr><td colSpan={6} className="empty">{t('loading')}</td></tr>}
                        {debts.data?.map((debt) => (
                            <tr key={debt.id}>
                                <td><b>{contacts.data?.find((contact) => contact.id === debt.contact_id)?.name || 'Контакт'}</b></td>
                                <td>{debt.description || '—'}</td>
                                <td className="amount">{Number(debt.amount).toLocaleString()} {debt.currency}</td>
                                <td>{debt.direction === 'they_owe_me' ? t('theyOwe') : t('iOweThem')}</td>
                                <td><span className={'status ' + debt.status}>{t(debt.status)}</span></td>
                                <td><div className="actions"><button className="icon-btn" title="Изменить" onClick={() => { setSelectedDebt(debt); form.reset({ contact_id: debt.contact_id, direction: debt.direction, amount: Number(debt.amount), currency: debt.currency, description: debt.description || '', due_date: debt.due_date || '' }); setOpen(true) }}><Pencil size={16} /></button><button className="icon-btn" title="Добавить платёж" onClick={() => { paymentForm.reset({ amount: 0, note: '' }); setPaymentDebt(debt) }}><CreditCard size={16} /></button><button className="icon-btn danger" onClick={() => { if (confirm('Удалить долг?')) remove.mutate(debt.id) }}><Trash2 size={16} /></button></div></td>
                            </tr>
                        ))}
                        {!debts.isLoading && !debts.data?.length && <tr><td colSpan={6} className="empty">{t('empty')}</td></tr>}
                    </tbody>
                </table>
            </div>

            {open && <div className="modal-bg"><form className="modal" onSubmit={form.handleSubmit((values) => createDebt.mutate({ ...values, description: values.description || undefined, due_date: values.due_date || undefined }))}>
                <div className="modal-head"><h2>{selectedDebt ? "Изменить долг" : "Добавить долг"}</h2><button type="button" className="icon-btn" onClick={() => setOpen(false)}><X size={18} /></button></div>
                <label className="field"><span>Контакт</span><select {...form.register('contact_id')}><option value="">Выберите контакт</option>{contacts.data?.map((contact) => <option key={contact.id} value={contact.id}>{contact.name}</option>)}</select>{form.formState.errors.contact_id && <small className="field-error">{form.formState.errors.contact_id.message}</small>}</label>
                <label className="field"><span>{t('direction')}</span><select {...form.register('direction')}><option value="they_owe_me">{t('theyOwe')}</option><option value="i_owe_them">{t('iOweThem')}</option></select></label>
                <div className="form-row"><label className="field"><span>{t('amount')}</span><input type="number" step="0.01" {...form.register('amount')} />{form.formState.errors.amount && <small className="field-error">{form.formState.errors.amount.message}</small>}</label><label className="field"><span>{t('currency')}</span><select {...form.register('currency')}><option>TJS</option><option>USD</option><option>EUR</option><option>RUB</option></select></label></div>
                <label className="field"><span>{t('description')}</span><input {...form.register('description')} /></label>
                <label className="field"><span>{t('dueDate')}</span><input type="date" {...form.register('due_date')} /></label>
                <div className="modal-actions"><button type="button" className="btn secondary" onClick={() => setOpen(false)}>{t('cancel')}</button><button className="btn primary" disabled={createDebt.isPending}>{t('save')}</button></div>
            </form></div>}

            {paymentDebt && <PaymentModal debt={paymentDebt} onClose={() => { setPaymentDebt(null); paymentForm.reset({ amount: 0, note: '' }) }} form={paymentForm} onSubmit={(values) => payment.mutate(values)} loading={payment.isPending} />}
        </div>
    )
}

function PaymentModal({ debt, onClose, form, onSubmit, loading }: {
    debt: Debt
    onClose: () => void
    form: ReturnType<typeof useForm<PaymentFormInput, unknown, PaymentValues>>
    onSubmit: (values: PaymentValues) => void
    loading: boolean
}) {
    const { t } = useTranslation()
    const payments = useQuery({ queryKey: ['payments', debt.id], queryFn: () => getPayments(debt.id) })

    return (
        <div className="modal-bg"><form className="modal" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="modal-head"><h2>Платёж · {Number(debt.amount).toLocaleString()} {debt.currency}</h2><button type="button" className="icon-btn" onClick={onClose}><X size={18} /></button></div>
            <div className="payment-history"><b>История платежей</b>{payments.data?.map((item) => <div key={item.id}><span>{new Date(item.paid_at).toLocaleDateString()}</span><strong>{Number(item.amount).toLocaleString()} {debt.currency}</strong></div>)}{!payments.data?.length && <p className="muted">Платежей пока нет.</p>}</div>
            <label className="field"><span>{t('amount')}</span><input type="number" step="0.01" {...form.register('amount')} />{form.formState.errors.amount && <small className="field-error">{form.formState.errors.amount.message}</small>}</label>
            <label className="field"><span>{t('note')}</span><input {...form.register('note')} /></label>
            <div className="modal-actions"><button type="button" className="btn secondary" onClick={onClose}>{t('cancel')}</button><button className="btn primary" disabled={loading}>{t('save')}</button></div>
        </form></div>
    )
}
