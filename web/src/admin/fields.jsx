import { Icon } from '../icons'

// One text in two languages: Arabic box + English box
export function BiField({ label, hint, value, onChange, multiline = false, required = true }) {
  const Tag = multiline ? 'textarea' : 'input'
  const missing = required && (!value.ar.trim() || !value.en.trim())
  return (
    <div className="adm-field">
      <span className="adm-label">{label}{required && <i className="adm-req">*</i>}</span>
      {hint && <small className="adm-hint">{hint}</small>}
      <div className="adm-bi">
        <label className="adm-lang">
          <span>عربي</span>
          <Tag dir="rtl" rows={multiline ? 4 : undefined} value={value.ar}
            onChange={(e) => onChange({ ...value, ar: e.target.value })} />
        </label>
        <label className="adm-lang">
          <span>English</span>
          <Tag dir="ltr" lang="en" rows={multiline ? 4 : undefined} value={value.en}
            onChange={(e) => onChange({ ...value, en: e.target.value })} />
        </label>
      </div>
      {missing && <small className="adm-warn">لازم تكتب العربي والإنجليزي.</small>}
    </div>
  )
}

export function TextField({ label, hint, error, value, onChange, dir, type = 'text', inputMode, placeholder, required }) {
  return (
    <label className="adm-field">
      <span className="adm-label">{label}{required && <i className="adm-req">*</i>}</span>
      {hint && <small className="adm-hint">{hint}</small>}
      <input type={type} dir={dir} inputMode={inputMode} placeholder={placeholder}
        value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />
      {error && <small className="adm-warn">{error}</small>}
    </label>
  )
}

const SERVICE_ICONS = ['install', 'snow', 'building', 'factory', 'bolt', 'design', 'contract', 'crane', 'shield', 'eye', 'clock', 'check']

export function IconPicker({ value, onChange }) {
  return (
    <div className="adm-field">
      <span className="adm-label">الأيقونة</span>
      <div className="adm-icons">
        {SERVICE_ICONS.map((n) => (
          <button type="button" key={n} className={`adm-icon-btn ${value === n ? 'on' : ''}`}
            aria-pressed={value === n} aria-label={n} onClick={() => onChange(n)}>
            <Icon n={n} s={26} />
          </button>
        ))}
      </div>
    </div>
  )
}

export function Section({ title, hint, children, actions }) {
  return (
    <section className="adm-card">
      <div className="adm-card-head">
        <div>
          <h2>{title}</h2>
          {hint && <p className="adm-hint">{hint}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}
