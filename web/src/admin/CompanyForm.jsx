import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { BiField, Section, TextField } from './fields'
import { useDirtyFlag, useToast, sameJson } from './state'
import {
  arabicError, isEgyptMobile, isEgyptPhone, isValidEmail, isValidLatLng,
  normalizeUrl, normDigits, parseMapInput, toIntlPhone, toLocalPhone,
} from './utils'

const TEXTS = ['tagline', 'headline', 'highlight', 'intro', 'about', 'address']

function fromRow(r) {
  const d = {
    phone: toLocalPhone(r.phone),
    whatsapp: toLocalPhone(r.whatsapp),
    email: r.email || '',
    lat: r.map_lat == null ? '' : String(r.map_lat),
    lng: r.map_lng == null ? '' : String(r.map_lng),
    facebook: r.facebook_url || '',
    instagram: r.instagram_url || '',
    brands: r.brands || [],
  }
  for (const f of TEXTS) d[f] = { ar: r[`${f}_ar`] || '', en: r[`${f}_en`] || '' }
  return d
}

const num = (s) => (String(s).trim() === '' ? null : Number(normDigits(s).trim()))

// Returns { errors: {field: text}, row: columns-to-save }
function check(d) {
  const errors = {}
  const row = {}

  for (const f of TEXTS) {
    if (!d[f].ar.trim() || !d[f].en.trim()) errors[f] = 'missing'
    row[`${f}_ar`] = d[f].ar.trim()
    row[`${f}_en`] = d[f].en.trim()
  }

  row.phone = toIntlPhone(d.phone)
  if (!isEgyptPhone(row.phone)) errors.phone = 'الرقم مش مظبوط. اكتبه كده: 01012345678 أو 0223456789'
  row.whatsapp = toIntlPhone(d.whatsapp)
  if (!isEgyptMobile(row.whatsapp)) errors.whatsapp = 'لازم رقم موبايل مصري (11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015)'

  row.email = d.email.trim()
  if (row.email && !isValidEmail(row.email)) errors.email = 'الإيميل مش مظبوط.'

  const lat = num(d.lat)
  const lng = num(d.lng)
  if (lat === null && lng === null) {
    row.map_lat = null
    row.map_lng = null
  } else if (!isValidLatLng(lat, lng)) {
    errors.map = 'الإحداثيات مش مظبوطة. لازم الخانتين يتملوا بأرقام صح.'
  } else {
    row.map_lat = lat
    row.map_lng = lng
  }

  for (const [key, col] of [['facebook', 'facebook_url'], ['instagram', 'instagram_url']]) {
    const url = normalizeUrl(d[key])
    if (url === null) errors[key] = 'اللينك مش مظبوط.'
    else row[col] = url || null
  }

  row.brands = d.brands.map((b) => b.trim()).filter(Boolean)
  return { errors, row }
}

export default function CompanyForm({ companyId }) {
  const toast = useToast()
  const [original, setOriginal] = useState(null)
  const [draft, setDraft] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchRow = useCallback(
    () => supabase.from('companies').select('*').eq('id', companyId).single(), [companyId])

  const apply = ({ data, error }) => {
    if (error) return setLoadError(arabicError(error))
    const d = fromRow(data)
    setOriginal(d)
    setDraft(d)
    setLoadError('')
  }

  const load = async () => apply(await fetchRow())

  useEffect(() => {
    let alive = true
    fetchRow().then((res) => { if (alive) apply(res) })
    return () => { alive = false }
  }, [fetchRow])

  const dirty = !!draft && !sameJson(draft, original)
  useDirtyFlag('company', dirty)

  const { errors } = useMemo(() => (draft ? check(draft) : { errors: {} }), [draft])

  if (loadError) {
    return <div className="adm-alert">{loadError} <button className="adm-btn adm-btn-ghost" onClick={load}>جرّب تاني</button></div>
  }
  if (!draft) return <p className="adm-hint">جاري التحميل…</p>

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }))
  const text = (f) => ({ value: draft[f], onChange: (v) => set({ [f]: v }) })

  const save = async () => {
    const { errors: errs, row } = check(draft)
    const problems = Object.values(errs)
    if (problems.length) {
      return toast(problems.includes('missing')
        ? 'فيه نصوص ناقصة. كل نص لازم يتكتب بالعربي والإنجليزي.'
        : problems[0], 'error')
    }
    setSaving(true)
    try {
      const res = await supabase.from('companies').update(row).eq('id', companyId).select()
      if (res.error) throw res.error
      if (!res.data?.length) throw new Error('permission')
      const d = fromRow(res.data[0])
      setOriginal(d)
      setDraft(d)
      toast('اتحفظ ✓ والتعديل ظهر على الموقع')
    } catch (e) {
      toast(arabicError(e), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Section title="📝 النصوص" hint="كل نص ليه خانة عربي وخانة إنجليزي، والاتنين لازم يتملوا.">
        <BiField label="الجملة الرئيسية" hint="الجملة اللي تحت اسم الشركة في أول الصفحة" {...text('headline')} />
        <BiField label="الجزء الملوّن" hint="الكلام الملوّن اللي بييجي بعد الجملة الرئيسية" {...text('highlight')} />
        <BiField label="المقدمة" hint="الفقرة اللي تحت الجملة الرئيسية" multiline {...text('intro')} />
        <BiField label="من نحن" hint="الفقرة اللي في قسم (من نحن)" multiline {...text('about')} />
        <BiField label="السطر اللي تحت اللوجو" hint="بيظهر في آخر الصفحة تحت اللوجو" {...text('tagline')} />
      </Section>

      <Section title="📞 بيانات التواصل">
        <TextField label="رقم التليفون" hint="اكتبه عادي زي ما بتكتبه: 01012345678" dir="ltr" inputMode="tel" required
          value={draft.phone} onChange={(v) => set({ phone: v })} error={errors.phone} />
        <TextField label="رقم الواتساب" hint="رقم الموبايل اللي عليه واتساب. زراير (كلّمنا واتساب) بتبعت عليه." dir="ltr" inputMode="tel" required
          value={draft.whatsapp} onChange={(v) => set({ whatsapp: v })} error={errors.whatsapp} />
        <TextField label="الإيميل" dir="ltr" type="email" inputMode="email"
          value={draft.email} onChange={(v) => set({ email: v })} error={errors.email} />
        <BiField label="العنوان" {...text('address')} />
      </Section>

      <MapSection draft={draft} set={set} error={errors.map} />

      <Section title="🌐 السوشيال ميديا" hint="سيب الخانة فاضية لو مش عايز الزرار يظهر في الموقع.">
        <TextField label="لينك فيسبوك" dir="ltr" inputMode="url" placeholder="https://facebook.com/..."
          value={draft.facebook} onChange={(v) => set({ facebook: v })} error={errors.facebook} />
        <TextField label="لينك إنستجرام" dir="ltr" inputMode="url" placeholder="https://instagram.com/..."
          value={draft.instagram} onChange={(v) => set({ instagram: v })} error={errors.instagram} />
      </Section>

      <BrandsSection brands={draft.brands} onChange={(brands) => set({ brands })} />

      {dirty && (
        <div className="adm-savebar" role="region" aria-label="حفظ">
          <span>فيه تعديلات لسه ما اتحفظتش</span>
          <div>
            <button className="adm-btn adm-btn-ghost" onClick={() => setDraft(original)} disabled={saving}>تراجع</button>
            <button className="adm-btn adm-btn-primary" onClick={save} disabled={saving}>
              {saving ? 'جاري الحفظ…' : '✓ حفظ التعديلات'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}

function MapSection({ draft, set, error }) {
  const [paste, setPaste] = useState('')
  const [msg, setMsg] = useState(null)

  const onPaste = (v) => {
    setPaste(v)
    if (!v.trim()) return setMsg(null)
    const r = parseMapInput(v)
    if (r.error === 'short') {
      setMsg({ type: 'warn', text: 'اللينك القصير (maps.app.goo.gl) مش بيتفك من هنا. افتحه في المتصفح وانسخ اللينك الطويل من فوق، أو استخدم طريقة الأرقام اللي تحت.' })
    } else if (r.error) {
      setMsg({ type: 'warn', text: 'مش لاقي مكان في اللي اتلصق. جرّب الأرقام بالطريقة اللي تحت.' })
    } else {
      set({ lat: String(r.lat), lng: String(r.lng) })
      setMsg({ type: 'ok', text: '✓ المكان اتحدد. بص على الخريطة تحت واتأكد، وبعدين احفظ.' })
    }
  }

  const lat = Number(normDigits(draft.lat))
  const lng = Number(normDigits(draft.lng))
  const valid = draft.lat !== '' && draft.lng !== '' && isValidLatLng(lat, lng)

  return (
    <Section title="📍 مكان الشركة على الخريطة">
      <TextField label="الصق لينك جوجل ماب أو الأرقام هنا" dir="ltr"
        placeholder="https://www.google.com/maps/... أو 30.2876, 31.7493"
        value={paste} onChange={onPaste} />
      {msg && <p className={msg.type === 'ok' ? 'adm-ok' : 'adm-warn'}>{msg.text}</p>}

      <details className="adm-help">
        <summary>إزاي أجيب الأرقام (الإحداثيات)؟</summary>
        <ol>
          <li><b>على الكمبيوتر:</b> افتح جوجل ماب، ودوس <b>كليك يمين</b> على مكان الشركة بالظبط. أول سطر في القايمة هيبقى أرقام زي <code dir="ltr">30.2876, 31.7493</code>. دوس عليه، هيتنسخ لوحده. الصقه في الخانة اللي فوق.</li>
          <li><b>على الموبايل:</b> افتح تطبيق جوجل ماب، واضغط <b>ضغطة طويلة</b> على المكان لحد ما يظهر دبّوس أحمر. الأرقام هتظهر فوق في خانة البحث. انسخها والصقها فوق.</li>
          <li>ممكن كمان تكتب الرقم الأول في خانة (خط العرض) والتاني في خانة (خط الطول) تحت.</li>
        </ol>
      </details>

      <div className="adm-row">
        <TextField label="خط العرض (Latitude)" dir="ltr" inputMode="decimal" placeholder="30.2876"
          value={draft.lat} onChange={(v) => set({ lat: v })} />
        <TextField label="خط الطول (Longitude)" dir="ltr" inputMode="decimal" placeholder="31.7493"
          value={draft.lng} onChange={(v) => set({ lng: v })} />
      </div>
      {error && <p className="adm-warn">{error}</p>}

      {valid ? (
        <div className="adm-map">
          <iframe title="معاينة الخريطة" loading="lazy"
            src={`https://maps.google.com/maps?q=${lat},${lng}&z=16&hl=ar&output=embed`} />
        </div>
      ) : (
        <p className="adm-hint">مفيش مكان متحدد. الخريطة مش هتظهر في الموقع.</p>
      )}
      {(draft.lat || draft.lng) && (
        <button type="button" className="adm-btn adm-btn-ghost" onClick={() => { set({ lat: '', lng: '' }); setPaste(''); setMsg(null) }}>
          شيل الخريطة من الموقع
        </button>
      )}
    </Section>
  )
}

function BrandsSection({ brands, onChange }) {
  const [input, setInput] = useState('')

  const add = () => {
    const b = input.trim()
    if (!b) return
    if (!brands.some((x) => x.toLowerCase() === b.toLowerCase())) onChange([...brands, b])
    setInput('')
  }

  return (
    <Section title="🏷️ الماركات" hint="الأسامي اللي بتتحرك في الشريط تحت أول الصفحة.">
      <div className="adm-chips">
        {brands.length === 0 && <span className="adm-hint">مفيش ماركات، والشريط مش هيظهر.</span>}
        {brands.map((b) => (
          <span className="adm-chip" key={b} dir="ltr">
            {b}
            <button type="button" aria-label={`امسح ${b}`} onClick={() => onChange(brands.filter((x) => x !== b))}>✕</button>
          </span>
        ))}
      </div>
      <div className="adm-add-row">
        <input dir="ltr" placeholder="اسم الماركة، زي Carrier" value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
        <button type="button" className="adm-btn adm-btn-ghost" onClick={add} disabled={!input.trim()}>＋ إضافة</button>
      </div>
    </Section>
  )
}
