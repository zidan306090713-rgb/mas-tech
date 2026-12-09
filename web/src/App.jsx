import { useEffect, useState } from 'react'
import { companies } from './data/companies'
import { ui } from './i18n'

function Logo({ company, size = 44 }) {
  if (company.logo) {
    return <img src={company.logo} alt={company.name} className="logo-img" style={{ width: size, height: size }} />
  }
  return (
    <span className="logo-badge" style={{ width: size, height: size, fontSize: size * 0.34, background: company.colors.primary }}>
      {company.initials}
    </span>
  )
}

export default function App() {
  const [companyId, setCompanyId] = useState('mastech')
  const [lang, setLang] = useState('ar')
  const [flipping, setFlipping] = useState(false)

  const c = companies[companyId]
  const t = ui[lang]
  const tr = (obj) => obj[lang]
  const waLink = `https://wa.me/${c.phone}`

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  useEffect(() => {
    document.title = c.name
  }, [c])

  const switchCompany = (id) => {
    if (id === companyId || flipping) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    setFlipping(true)
    setTimeout(() => setCompanyId(id), 350)
    setTimeout(() => setFlipping(false), 700)
  }

  const sendForm = (e) => {
    e.preventDefault()
    const f = new FormData(e.target)
    const msg = `${t.form.name}: ${f.get('name')}\n${t.form.phone}: ${f.get('phone')}\n${f.get('message')}`
    window.open(`${waLink}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  return (
    <div
      className="app"
      style={{ '--primary': c.colors.primary, '--dark': c.colors.dark, '--accent': c.colors.accent }}
    >
      <header className="header">
        <a href="#home" className="brand">
          <Logo company={c} size={40} />
          <span>{c.name}</span>
        </a>

        <nav className="nav">
          {Object.entries(t.nav).map(([id, label]) => (
            <a key={id} href={`#${id}`}>{label}</a>
          ))}
        </nav>

        <div className="header-actions">
          <button className="lang-btn" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
            {t.langBtn}
          </button>
          <div className="switcher">
            {Object.values(companies).map((co) => (
              <button
                key={co.id}
                className={`switch-btn ${co.id === companyId ? 'active' : ''}`}
                onClick={() => switchCompany(co.id)}
                title={`${t.switchTo} ${co.name}`}
                aria-label={co.name}
              >
                <Logo company={co} size={36} />
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className={`page ${flipping ? 'flipping' : ''}`}>
        <section id="home" className="hero">
          <div className="hero-inner">
            <Logo company={c} size={96} />
            <h1>{c.name}</h1>
            <p className="tagline">{tr(c.tagline)}</p>
            <div className="hero-btns">
              <a className="btn primary" href={waLink} target="_blank" rel="noreferrer">{t.cta}</a>
              <a className="btn ghost" href="#projects">{t.nav.projects}</a>
            </div>
          </div>
        </section>

        <section id="about" className="section">
          <h2>{t.aboutTitle}</h2>
          <p className="about-text">{tr(c.about)}</p>
          <div className="stats">
            {c.stats.map((s, i) => (
              <div className="stat" key={i}>
                <strong>{s.value}</strong>
                <span>{tr(s.label)}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="services" className="section alt">
          <h2>{t.servicesTitle}</h2>
          <div className="grid">
            {c.services.map((s, i) => (
              <div className="card" key={i}>
                <div className="icon">{s.icon}</div>
                <h3>{tr(s.title)}</h3>
                <p>{tr(s.text)}</p>
              </div>
            ))}
          </div>
          <h3 className="sub">{t.brandsTitle}</h3>
          <div className="brands">
            {c.brands.map((b) => (
              <span key={b} className="brand-chip">{b}</span>
            ))}
          </div>
        </section>

        <section id="projects" className="section">
          <h2>{t.projectsTitle}</h2>
          <div className="grid">
            {c.projects.map((p, i) => (
              <div className="project" key={i}>
                {p.image
                  ? <img src={p.image} alt={tr(p.title)} />
                  : <div className="project-ph">❄️</div>}
                <div className="project-info">
                  <span className="tag">{tr(p.category)}</span>
                  <h3>{tr(p.title)}</h3>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="section alt">
          <h2>{t.contactTitle}</h2>
          <div className="contact">
            <div className="contact-info">
              <p>📞 <a href={`tel:+${c.phone}`} dir="ltr">+{c.phone}</a></p>
              <p>✉️ <a href={`mailto:${c.email}`}>{c.email}</a></p>
              <p>📍 {tr(c.address)}</p>
            </div>
            <form className="contact-form" onSubmit={sendForm}>
              <input name="name" placeholder={t.form.name} required />
              <input name="phone" placeholder={t.form.phone} required />
              <textarea name="message" placeholder={t.form.message} rows="4" required />
              <button className="btn primary" type="submit">{t.form.send}</button>
            </form>
          </div>
        </section>

        <footer className="footer">
          © {new Date().getFullYear()} {c.name} — {t.rights}
        </footer>
      </main>

      <a className="wa-float" href={waLink} target="_blank" rel="noreferrer" aria-label="WhatsApp">
        <svg viewBox="0 0 24 24" width="30" height="30" fill="#fff">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z" />
        </svg>
      </a>
    </div>
  )
}
