import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LayoutDashboard, Users, Wallet, Folder, UserRound, LogOut } from 'lucide-react'
import { clearTokens } from '../api/client'
import { logout } from '../api/auth'

export default function Layout() {
    const { t, i18n } = useTranslation()
    const navigate = useNavigate()

    async function handleLogout() {
        const refreshToken = localStorage.getItem('refreshToken')

        try {
            if (refreshToken) await logout(refreshToken)
        } finally {
            clearTokens()
            navigate('/login')
        }
    }

    function changeLanguage() {
        const language = i18n.language === 'ru' ? 'en' : 'ru'
        i18n.changeLanguage(language)
        localStorage.setItem('language', language)
    }

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">A</div>
                    <div>
                        <h2>ADL 5:8</h2>
                        <span>DEBT MANAGER</span>
                    </div>
                </div>

                <p className="nav-label">MENU</p>
                <nav className="navigation">
                    <NavLink to="/" end><LayoutDashboard size={19} />{t('dashboard')}</NavLink>
                    <NavLink to="/contacts"><Users size={19} />{t('contacts')}</NavLink>
                    <NavLink to="/debts"><Wallet size={19} />{t('debts')}</NavLink>
                    <NavLink to="/folders"><Folder size={19} />{t('folders')}</NavLink>
                    <NavLink to="/profile"><UserRound size={19} />{t('profile')}</NavLink>
                </nav>

                <div className="sidebar-bottom">
                    <button className="side-button" onClick={changeLanguage}>{t('language')}: {i18n.language.toUpperCase()}</button>
                    <button className="side-button logout" onClick={handleLogout}><LogOut size={18} />{t('logout')}</button>
                </div>
            </aside>

            <main className="main">
                <header className="topbar">
                    <div>
                        <span className="topbar-small">ADL 5:8 / WORKSPACE</span>
                        <p>Smart Debt Management</p>
                    </div>
                    <div className="online"><span /> Secure workspace</div>
                </header>
                <section className="content">
                    <Outlet />
                </section>
            </main>
        </div>
    )
}
