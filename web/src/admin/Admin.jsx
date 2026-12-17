import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { companies } from '../data/companies'
import { Icon } from '../icons'
import CompanyForm from './CompanyForm'
import PasswordDialog from './PasswordDialog'
import { ProjectsEditor, ServicesEditor, StatsEditor } from './sections'
import { ToastContext, confirmLeave, hasUnsaved } from './state'
import { arabicError } from './utils'
import './admin.css'

const TABS = [
  { id: 'texts', label: 'النصوص والتواصل', emoji: '📝' },
  { id: 'services', label: 'الخدمات', emoji: '🛠️' },
  { id: 'projects', label: 'المشاريع والصور', emoji: '🖼️' },
]

export default function Admin() {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const toast = useCallback((text, type = 'ok') => {
    const id = ++nextId.current
    setToasts((t) => [...t, { id, text, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), type === 'error' ? 6000 : 3000)
  }, [])

  // Arabic, RTL, not indexed by search engines
  useEffect(() => {
    document.documentElement.lang = 'ar'
    document.documentElement.dir = 'rtl'
    document.documentElement.dataset.theme = localStorage.getItem('theme') || 'light'
    document.title = 'لوحة التحكم — MAS TECH & ELALAMIA'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      <div className="adm">
        <Gate />
        <div className="adm-toasts" role="status" aria-live="polite">
          {toasts.map((t) => <div key={t.id} className={`adm-toast ${t.type}`}>{t.text}</div>)}
        </div>
      </div>
    </ToastContext.Provider>
  )
}

// ---------- Who is signed in? ----------

function Gate() {
  const [session, setSession] = useState(undefined) // undefined = still checking
  const [role, setRole] = useState({ userId: null, status: 'checking' }) // checking | admin | not-admin | error

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id
  const checkAdmin = useCallback(async () => {
    if (!userId) return
    setRole({ userId, status: 'checking' })
    const { data, error } = await supabase.rpc('is_admin')
    setRole({ userId, status: error ? 'error' : data ? 'admin' : 'not-admin' })
  }, [userId])

  useEffect(() => {
    if (!userId) return
    supabase.rpc('is_admin').then(({ data, error }) =>
      setRole({ userId, status: error ? 'error' : data ? 'admin' : 'not-admin' }))
  }, [userId])

  const signOut = async () => {
    if (!confirmLeave()) return
    await supabase.auth.signOut()
  }

  if (!supabase) {
    return <Center><h1>لوحة التحكم مش متوصّلة</h1><p>مفاتيح Supabase مش موجودة في إعدادات الموقع. كلّم المطوّر.</p></Center>
  }
  if (session === undefined) return <Spinner />
  if (!session) return <Login />

  const status = role.userId === userId ? role.status : 'checking'
  if (status === 'checking') return <Spinner />
  if (status === 'error') {
    return (
      <Center>
        <h1>مش قادر أتأكد من الحساب</h1>
        <p>فيه مشكلة في الاتصال. اتأكد من الإنترنت وجرّب تاني.</p>
        <button className="adm-btn adm-btn-primary adm-btn-lg" onClick={checkAdmin}>جرّب تاني</button>
      </Center>
    )
  }
  if (status === 'not-admin') {
    return (
      <Center>
        <h1>الحساب ده مش أدمن</h1>
        <p>الحساب ده مش مسموحله يعدّل الموقع.</p>
        <button className="adm-btn adm-btn-primary adm-btn-lg" onClick={signOut}>خروج</button>
      </Center>
    )
  }
  return <Dashboard email={session.user.email} onSignOut={signOut} />
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (err) setError(arabicError(err))
    setBusy(false)
  }

  return (
    <Center>
      <div className="adm-login-logos">
        {Object.values(companies).map((c) => <img key={c.id} src={c.icon} alt={c.name} />)}
      </div>
      <h1>لوحة التحكم</h1>
      <p>سجّل دخول عشان تعدّل الموقع.</p>
      <form className="adm-login" onSubmit={submit}>
        <label className="adm-field">
          <span className="adm-label">الإيميل</span>
          <input type="email" dir="ltr" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="adm-field">
          <span className="adm-label">الباسورد</span>
          <div className="adm-pass">
            <input type={showPass ? 'text' : 'password'} dir="ltr" autoComplete="current-password" required
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setShowPass(!showPass)}>
              {showPass ? 'إخفاء' : 'إظهار'}
            </button>
          </div>
        </label>
        {error && <p className="adm-alert">{error}</p>}
        <button className="adm-btn adm-btn-primary adm-btn-lg" disabled={busy}>
          {busy ? 'جاري الدخول…' : 'دخول'}
        </button>
      </form>
      <a className="adm-back" href="/">← ارجع للموقع</a>
    </Center>
  )
}

// ---------- Dashboard ----------

function Dashboard({ email, onSignOut }) {
  const [companyId, setCompanyId] = useState('mastech')
  const [tab, setTab] = useState('texts')
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  const [passwordOpen, setPasswordOpen] = useState(false)
  const c = companies[companyId]

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  // Warn before closing the tab with unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (!hasUnsaved()) return
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [])

  const go = (fn) => { if (confirmLeave()) { fn(); window.scrollTo({ top: 0 }) } }

  return (
    <div className="adm-dash"
      style={{ '--primary': c.colors.primary, '--dark': c.colors.dark, '--accent': c.colors.accent, '--secondary': c.colors.secondary }}>
      <header className="adm-top">
        <div className="adm-top-brand">
          <img src={c.icon} alt="" />
          <div>
            <strong>لوحة التحكم</strong>
            <small dir="ltr">{email}</small>
          </div>
        </div>
        <div className="adm-top-actions">
          <button className="adm-btn adm-btn-icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}>
            <Icon n={theme === 'dark' ? 'sun' : 'moon'} s={18} />
          </button>
          <a className="adm-btn adm-btn-ghost" href={`/?c=${companyId}`} target="_blank" rel="noopener noreferrer">افتح الموقع ↗</a>
          <button className="adm-btn adm-btn-ghost" onClick={() => setPasswordOpen(true)}>كلمة المرور</button>
          <button className="adm-btn adm-btn-ghost" onClick={onSignOut}>خروج</button>
        </div>
      </header>

      {passwordOpen && <PasswordDialog email={email} onClose={() => setPasswordOpen(false)} />}

      <main className="adm-main">
        <div className="adm-switch" role="tablist" aria-label="الشركة">
          {Object.values(companies).map((co) => (
            <button key={co.id} role="tab" aria-selected={co.id === companyId}
              className={`adm-switch-btn ${co.id === companyId ? 'on' : ''}`}
              style={{ '--co': co.colors.primary }}
              onClick={() => co.id !== companyId && go(() => setCompanyId(co.id))}>
              <img src={co.icon} alt="" />
              <span>{co.name}</span>
            </button>
          ))}
        </div>

        <nav className="adm-tabs" role="tablist" aria-label="الأقسام">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={t.id === tab}
              className={`adm-tab ${t.id === tab ? 'on' : ''}`}
              onClick={() => t.id !== tab && go(() => setTab(t.id))}>
              <span aria-hidden="true">{t.emoji}</span> {t.label}
            </button>
          ))}
        </nav>

        <p className="adm-editing">بتعدّل دلوقتي: <b>{c.name}</b></p>

        <div key={`${companyId}-${tab}`} className="adm-content">
          {tab === 'texts' && (
            <>
              <CompanyForm companyId={companyId} />
              <StatsEditor companyId={companyId} />
            </>
          )}
          {tab === 'services' && <ServicesEditor companyId={companyId} />}
          {tab === 'projects' && <ProjectsEditor companyId={companyId} />}
        </div>
      </main>
    </div>
  )
}

const Center = ({ children }) => <div className="adm-center"><div className="adm-center-box">{children}</div></div>
const Spinner = () => <div className="splash" aria-busy="true"><span className="splash-spinner" /></div>
