import { useQuery } from '@tanstack/react-query'
import { ArrowDownLeft, ArrowUpRight, Users, Wallet } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getDashboard, getDebts, getContacts } from '../api/data'

export default function Dashboard() {
    const { t } = useTranslation()
    const summary = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })
    const debts = useQuery({ queryKey: ['debts'], queryFn: getDebts })
    const contacts = useQuery({ queryKey: ['contacts'], queryFn: getContacts })

    const stats = summary.data
    const cards = [
        { label: t('totalContacts'), value: stats?.contacts_count ?? contacts.data?.length ?? 0, icon: Users, color: 'blue' },
        { label: t('totalDebts'), value: stats?.counts.total ?? debts.data?.length ?? 0, icon: Wallet, color: 'purple' },
        { label: t('oweMe'), value: Number(stats?.outstanding.they_owe_me ?? 0).toLocaleString(), icon: ArrowDownLeft, color: 'green' },
        { label: t('iOwe'), value: Number(stats?.outstanding.i_owe_them ?? 0).toLocaleString(), icon: ArrowUpRight, color: 'orange' }
    ]

    return (
        <div>
            <div className="page-heading">
                <div><p className="eyebrow">OVERVIEW</p><h1>{t('dashboard')}</h1><p className="muted">{t('welcome')}! Здесь собрана информация о ваших финансах.</p></div>
            </div>

            {(summary.isError || debts.isError || contacts.isError) && <div className="notice">Не удалось загрузить часть данных. Проверь подключение к серверу.</div>}

            <div className="stats-grid">
                {cards.map((card) => {
                    const Icon = card.icon
                    return (
                        <div className="stat-card" key={card.label}>
                            <div className="stat-top"><span>{card.label}</span><div className={'stat-icon ' + card.color}><Icon size={20} /></div></div>
                            <h2>{card.value}</h2>
                            <span className="stat-foot">ADL 5:8 workspace</span>
                        </div>
                    )
                })}
            </div>

            <div className="section-heading"><div><p className="eyebrow">RECENT ACTIVITY</p><h2>Последние долги</h2></div></div>
            <div className="table-wrap">
                <table>
                    <thead><tr><th>{t('description')}</th><th>{t('amount')}</th><th>{t('direction')}</th><th>{t('status')}</th></tr></thead>
                    <tbody>
                        {debts.data?.slice(0, 6).map((debt) => (
                            <tr key={debt.id}>
                                <td>{debt.description || 'Без описания'}</td>
                                <td className="amount">{Number(debt.amount).toLocaleString()} {debt.currency}</td>
                                <td>{debt.direction === 'they_owe_me' ? t('theyOwe') : t('iOweThem')}</td>
                                <td><span className={'status ' + debt.status}>{t(debt.status)}</span></td>
                            </tr>
                        ))}
                        {!debts.isLoading && !debts.data?.length && <tr><td colSpan={4} className="empty">{t('empty')}</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
