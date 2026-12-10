import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './icons'
import './gallery.css'

const photosOf = (p) => (p.images?.length ? p.images : p.image ? [p.image] : [])

const TXT = {
  ar: { open: 'افتح صور المشروع', close: 'اقفل', prev: 'الصورة اللي قبلها', next: 'الصورة اللي بعدها' },
  en: { open: 'Open project photos', close: 'Close', prev: 'Previous photo', next: 'Next photo' },
}

export default function ProjectsGrid({ c, tr, delay, lang }) {
  const [open, setOpen] = useState(null)
  const txt = TXT[lang] || TXT.ar

  return (
    <>
      <div className="projects">
        {c.projects.map((p, i) => {
          const photos = photosOf(p)
          const clickable = photos.length > 0
          const show = () => setOpen(p)
          return (
            <article
              key={i}
              className={`project reveal ${i === 0 ? 'featured' : ''} ${clickable ? 'has-photos' : ''}`}
              style={delay(i)}
              {...(clickable && {
                role: 'button',
                tabIndex: 0,
                'aria-label': `${txt.open}: ${tr(p.title)}`,
                onClick: show,
                onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show() } },
              })}
            >
              {photos[0]
                ? <img src={photos[0]} alt={tr(p.title)} loading="lazy" />
                : <div className="project-ph"><Icon n={c.services.length ? c.services[i % c.services.length].icon : 'building'} s={i === 0 ? 96 : 64} /></div>}
              {photos.length > 1 && <span className="project-count" aria-hidden="true">📷 {photos.length}</span>}
              <div className="project-overlay">
                <span className="tag">{tr(p.category)}</span>
                <h3>{tr(p.title)}</h3>
              </div>
            </article>
          )
        })}
      </div>
      {open && <Lightbox project={open} tr={tr} lang={lang} txt={txt} onClose={() => setOpen(null)} />}
    </>
  )
}

function Lightbox({ project, tr, lang, txt, onClose }) {
  const photos = photosOf(project)
  const n = photos.length
  const rtl = lang === 'ar'
  const [i, setI] = useState(0)
  const closeBtn = useRef(null)
  const activeThumb = useRef(null)
  const touchX = useRef(null)
  const latest = useRef({})
  const go = (d) => setI((x) => (x + d + n) % n)
  useEffect(() => { latest.current = { go, onClose, rtl } })

  // Keyboard, scroll lock, focus (set once while open)
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    const lastFocus = document.activeElement
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    const onKey = (e) => {
      const { go, onClose, rtl } = latest.current
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(rtl ? -1 : 1)
      else if (e.key === 'ArrowLeft') go(rtl ? 1 : -1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      lastFocus?.focus?.()
    }
  }, [])

  // Preload the next and previous photos, keep the active thumbnail visible
  useEffect(() => {
    ;[i + 1, i - 1].forEach((k) => { const img = new Image(); img.src = photos[(k + n) % n] })
    activeThumb.current?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [i, n, photos])

  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX }
  const onTouchEnd = (e) => {
    if (touchX.current == null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(dx) > 50 && n > 1) go((dx < 0) !== rtl ? 1 : -1)
  }

  return createPortal(
    <div className="lb" role="dialog" aria-modal="true" aria-label={tr(project.title)} dir={rtl ? 'rtl' : 'ltr'}>
      <div className="lb-top">
        <div className="lb-title">
          <span className="lb-tag">{tr(project.category)}</span>
          <h3>{tr(project.title)}</h3>
        </div>
        {n > 1 && <span className="lb-count">{i + 1} / {n}</span>}
        <button ref={closeBtn} className="lb-btn" onClick={onClose} aria-label={txt.close}>✕</button>
      </div>

      <div className="lb-stage" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
        onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <img key={photos[i]} src={photos[i]} alt={`${tr(project.title)} (${i + 1}/${n})`} />
        {n > 1 && (
          <>
            <button className="lb-btn lb-nav lb-prev" onClick={() => go(-1)} aria-label={txt.prev}>{rtl ? '›' : '‹'}</button>
            <button className="lb-btn lb-nav lb-next" onClick={() => go(1)} aria-label={txt.next}>{rtl ? '‹' : '›'}</button>
          </>
        )}
      </div>

      {n > 1 && (
        <div className="lb-thumbs">
          {photos.map((src, k) => (
            <button key={src + k} ref={k === i ? activeThumb : null} className={k === i ? 'on' : ''}
              onClick={() => setI(k)} aria-label={`${k + 1} / ${n}`} aria-current={k === i}>
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body,
  )
}
