import { useEffect, useState } from 'react'
import { companies as fallbackCompanies } from './data/companies'
import { fetchSiteData, readCache, writeCache } from './data/siteData'
import { supabase } from './lib/supabase'
import { ui } from './i18n'
import { Icon } from './icons'

const params = new URLSearchParams(window.location.search)

const initialTheme = () => {
  const saved = localStorage.getItem('theme')
  if (saved) return saved
  return 'light'
}

// Content source: Supabase -> cached copy -> companies.js (never shows an error to the visitor)
export default function App() {
  const [data, setData] = useState(() => readCache() || (supabase ? null : fallbackCompanies))

  useEffect(() => {
    let alive = true
    fetchSiteData().then((fresh) => {
      if (!alive) return
      if (fresh) {
        setData(fresh)
        writeCache(fresh)
      } else {
        setData((prev) => prev || fallbackCompanies)
      }
    })
    return () => { alive = false }
  }, [])

  if (!data) return <div className="splash" aria-busy="true"><span className="splash-spinner" /></div>
  return <Site companies={data} />
}

function Site({ companies }) {
  const [companyId, setCompanyId] = useState(() => (companies[params.get('c')] ? params.get('c') : 'elalamia'))
  const [lang, setLang] = useState(() => params.get('lang') || localStorage.getItem('lang') || 'ar')
  const [theme, setTheme] = useState(initialTheme)
  const [flipping, setFlipping] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [tab, setTab] = useState(companyId)

  const c = companies[companyId]
  const t = ui[lang]
  const tr = (obj) => obj[lang]
  const wa = `https://wa.me/${c.whatsapp}`
  const phoneLocal = '0' + c.phone.slice(2)
  const mapLink = c.location ? `https://www.google.com/maps?q=${c.location.lat},${c.location.lng}` : ''

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('lang', lang)
  }, [lang])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    document.title = "MAS TECH & ELALAMIA"
    document.querySelector("link[rel=icon]")?.setAttribute("href", `/favicon-${c.id}.png`)
  }, [c, lang])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Fade-in sections while scrolling
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          io.unobserve(e.target)
        }
      }),
      { threshold: 0.12 },
    )
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [companyId, lang])

  const switchCompany = (id) => {
    setMenuOpen(false)
    if (id === companyId || flipping) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    setFlipping(true)
    setTab(id)
    setTimeout(() => setCompanyId(id), 200)
    setTimeout(() => setFlipping(false), 450)
  }

  const sendForm = (e) => {
    e.preventDefault()
    const f = new FormData(e.target)
    const msg = `${t.form.name}: ${f.get('name')}\n${t.form.phone}: ${f.get('phone')}\n${f.get('message')}`
    window.open(`${wa}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  const delay = (i, step = 90) => ({ '--d': `${i * step}ms` })

  return (
    <div
      className="app"
      style={{ '--primary': c.colors.primary, '--dark': c.colors.dark, '--accent': c.colors.accent, '--secondary': c.colors.secondary }}
    >
      {/* ===== Header ===== */}
      <header className={`header ${scrolled ? 'scrolled' : ''}`}>
        <div className="header-bar">
          <a href="#home" className="brand">
            <span className="brand-icon"><img src={c.icon} alt="" /></span>
            <span className="brand-name">{c.name}</span>
          </a>

          <nav className={`nav ${menuOpen ? 'open' : ''}`}>
            {Object.entries(t.nav).map(([id, label]) => (
              <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>
            ))}
            <a className="btn btn-primary nav-cta" href={wa} target="_blank" rel="noreferrer">{t.cta}</a>
          </nav>

          <div className="actions">
            <button
              className="icon-btn"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title={theme === 'dark' ? t.themeLight : t.themeDark}
              aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
            >
              <Icon n={theme === 'dark' ? 'sun' : 'moon'} s={18} />
            </button>
            <button className="icon-btn lang-btn" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
              {t.langBtn}
            </button>
            <div className="switcher" style={{ '--i': Object.keys(companies).indexOf(tab) }}>
              <span className="switch-indicator" />
              {Object.values(companies).map((co) => (
                <button
                  key={co.id}
                  className={`switch-btn ${co.id === tab ? 'active' : ''}`}
                  onClick={() => switchCompany(co.id)}
                  title={`${t.switchTo} ${co.name}`}
                  aria-label={co.name}
                >
                  <img src={co.icon} alt="" className="switch-icon" />
                  <span className="switch-name">{co.name}</span>
                </button>
              ))}
            </div>
            <button className="icon-btn menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label={t.menu}>
              <Icon n={menuOpen ? 'close' : 'menu'} s={20} />
            </button>
          </div>
        </div>
      </header>

      <main className={`page ${flipping ? 'flipping' : ''}`}>
        {/* ===== Hero ===== */}
        <section id="home" className="hero">
          <div className="hero-bg" aria-hidden="true">
            <span className="grid-bg" />
            <span className="blob b1" />
            <span className="blob b2" />
            <span className="stripe s1" />
            <span className="stripe s2" />
          </div>

          <div className="container hero-grid">
            <div className="hero-copy">
              <h1 className="brand-title">
                <span className="grad">{c.name}</span>
              </h1>
              <p className="hero-tagline">{tr(c.headline)} <span className="grad">{tr(c.highlight)}</span></p>
              <p className="lead">{tr(c.intro)}</p>
              <div className="hero-btns">
                <a className="btn btn-primary" href={wa} target="_blank" rel="noreferrer">
                  {t.cta} <span className="arrow"><Icon n="arrow" s={18} /></span>
                </a>
                <a className="btn btn-ghost" href="#projects">{t.viewWork}</a>
              </div>
              <ul className="hero-points">
                {t.aboutPoints.slice(0, 2).map((p) => (
                  <li key={p}><Icon n="check" s={16} />{p}</li>
                ))}
              </ul>
            </div>

            <div className="hero-visual">
              <span className="ring r1" />
              <span className="ring r2" />
              <div className="emblem"><img src={c.icon} alt={c.name} /></div>
              {c.stats[0] && (
                <div className="float-card fc1">
                  <span className="fc-icon"><Icon n="clock" s={20} /></span>
                  <div><strong>{c.stats[0].value}</strong><small>{tr(c.stats[0].label)}</small></div>
                </div>
              )}
              {c.stats[1] && (
                <div className="float-card fc2">
                  <span className="fc-icon alt"><Icon n="check" s={20} /></span>
                  <div><strong>{c.stats[1].value}</strong><small>{tr(c.stats[1].label)}</small></div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ===== Brands marquee ===== */}
        {c.brands.length > 0 && <div className="brands-strip">
          <p className="brands-title">{t.brandsTitle}</p>
          <div className="marquee" dir="ltr">
            <div className="marquee-track">
              {[...c.brands, ...c.brands, ...c.brands, ...c.brands].map((b, i) => (
                <span key={i} className="marquee-item">{b}<i>✦</i></span>
              ))}
            </div>
          </div>
        </div>}

        {/* ===== About ===== */}
        <section id="about" className="section">
          <div className="container about-grid">
            <div className="reveal">
              <span className="eyebrow">{t.aboutEyebrow}</span>
              <h2 className="h2">{t.aboutTitle}</h2>
              <p className="muted big">{tr(c.about)}</p>
              <ul className="checks">
                {t.aboutPoints.map((p) => (
                  <li key={p}><span className="check"><Icon n="check" s={15} /></span>{p}</li>
                ))}
              </ul>
            </div>
            <div className="stats">
              {c.stats.map((s, i) => (
                <div className={`stat reveal ${i === 0 ? 'wide' : ''}`} style={delay(i)} key={i}>
                  <strong className="grad">{s.value}</strong>
                  <span>{tr(s.label)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Services ===== */}
        <section id="services" className="section alt">
          <div className="container">
            <div className="sec-head reveal">
              <span className="eyebrow">{t.servicesEyebrow}</span>
              <h2 className="h2">{t.servicesTitle}</h2>
            </div>
            <div className="services">
              {c.services.map((s, i) => (
                <article className="service reveal" style={delay(i)} key={i}>
                  <span className="service-num">0{i + 1}</span>
                  <span className="service-icon"><Icon n={s.icon} s={26} /></span>
                  <h3>{tr(s.title)}</h3>
                  <p>{tr(s.text)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Process ===== */}
        <section className="section">
          <div className="container">
            <div className="sec-head reveal">
              <span className="eyebrow">{t.processEyebrow}</span>
              <h2 className="h2">{t.processTitle}</h2>
            </div>
            <div className="process">
              {t.process.map((p, i) => (
                <div className="step reveal" style={delay(i, 120)} key={i}>
                  <span className="step-icon"><Icon n={p.icon} s={24} /><b>{i + 1}</b></span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Projects ===== */}
        <section id="projects" className="section alt">
          <div className="container">
            <div className="sec-head reveal">
              <span className="eyebrow">{t.projectsEyebrow}</span>
              <h2 className="h2">{t.projectsTitle}</h2>
            </div>
            <div className="projects">
              {c.projects.map((p, i) => (
                <article className={`project reveal ${i === 0 ? 'featured' : ''}`} style={delay(i)} key={i}>
                  {p.image
                    ? <img src={p.image} alt={tr(p.title)} loading="lazy" />
                    : <div className="project-ph"><Icon n={c.services.length ? c.services[i % c.services.length].icon : 'building'} s={i === 0 ? 96 : 64} /></div>}
                  <div className="project-overlay">
                    <span className="tag">{tr(p.category)}</span>
                    <h3>{tr(p.title)}</h3>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== CTA ===== */}
        <section className="section">
          <div className="container">
            <div className="cta reveal">
              <div>
                <h2>{t.ctaTitle}</h2>
                <p>{t.ctaText}</p>
              </div>
              <div className="cta-btns">
                <a className="btn btn-light" href={wa} target="_blank" rel="noreferrer"><Icon n="whatsapp" s={20} />{t.whatsapp}</a>
                <a className="btn btn-outline-light" href={`tel:+${c.phone}`}><Icon n="phone" s={18} />{t.callUs}</a>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Contact ===== */}
        <section id="contact" className="section alt">
          <div className="container contact-grid">
            <div className="reveal">
              <span className="eyebrow">{t.contactEyebrow}</span>
              <h2 className="h2">{t.contactTitle}</h2>
              <p className="muted big">{t.contactText}</p>
              <div className="info-list">
                <a className="info" href={`tel:+${c.phone}`}>
                  <span className="info-icon"><Icon n="phone" /></span>
                  <div><small>{t.phone}</small><strong dir="ltr">{phoneLocal}</strong></div>
                </a>
                {c.email && (
                  <a className="info" href={`mailto:${c.email}`}>
                    <span className="info-icon"><Icon n="mail" /></span>
                    <div><small>{t.email}</small><strong>{c.email}</strong></div>
                  </a>
                )}
                <a className="info" href={mapLink || undefined} target="_blank" rel="noreferrer">
                  <span className="info-icon"><Icon n="pin" /></span>
                  <div><small>{t.address}</small><strong>{tr(c.address)}</strong></div>
                </a>
              </div>
              {c.location && (
                <div className="map">
                  <iframe
                    title="map"
                    src={`https://maps.google.com/maps?q=${c.location.lat},${c.location.lng}&z=16&hl=${lang}&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                  <a className="map-btn" href={mapLink} target="_blank" rel="noreferrer"><Icon n="pin" s={16} />{t.openMap}</a>
                </div>
              )}
            </div>

            <form className="form reveal" onSubmit={sendForm}>
              <label className="field"><span>{t.form.name}</span><input name="name" required /></label>
              <label className="field"><span>{t.form.phone}</span><input name="phone" type="tel" dir="ltr" required /></label>
              <label className="field"><span>{t.form.message}</span><textarea name="message" rows="4" required /></label>
              <button className="btn btn-primary btn-block" type="submit"><Icon n="whatsapp" s={20} />{t.form.send}</button>
            </form>
          </div>
        </section>

        {/* ===== Footer ===== */}
        <footer className="footer">
          <div className="container footer-grid">
            <div>
              <div className="footer-logo"><img src={c.logo} alt={c.name} /></div>
              <p>{tr(c.tagline)}</p>
            </div>
            <div>
              <h4>{t.quickLinks}</h4>
              {Object.entries(t.nav).map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
            </div>
            <div>
              <h4>{t.nav.contact}</h4>
              <a href={`tel:+${c.phone}`} dir="ltr">{phoneLocal}</a>
              {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
              <span>{tr(c.address)}</span>
              <div className="socials">
                {c.social.facebook && <a className="social" href={c.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Icon n="facebook" s={18} /></a>}
                {c.social.instagram && <a className="social social-ig" href={c.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Icon n="instagram" s={22} /><span>Instagram</span></a>}
              </div>
            </div>
          </div>
          <div className="container footer-bottom">© {new Date().getFullYear()} {c.name}. {t.rights}</div>
        </footer>
      </main>

      <a className="wa-float" href={wa} target="_blank" rel="noreferrer" aria-label="WhatsApp">
        <Icon n="whatsapp" s={28} />
      </a>
    </div>
  )
}
