import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { supabase, imageUrl, IMAGES_BUCKET } from '../lib/supabase'
import { Icon } from '../icons'
import { Section } from './fields'
import GalleryField from './GalleryField'
import { revokePhotos } from './photos'
import { useDirtyFlag, useToast, sameJson } from './state'
import { arabicError, compressImage, extFor } from './utils'

/*
  Generic editor for a list table (stats / services / projects).
  config = {
    table, title, hint, addLabel, emptyText,
    hasImage   -> one photo per item (image_path)
    hasGallery -> many photos per item (images[], cover = images[0], image_path kept in sync)
    empty(): draft, fromRow(row): draft, toRow(draft): columns,
    validate(draft): error text | null, label(draft): card title,
    Fields: ({ draft, set }) => JSX
  }
*/

// Every Storage path a row points to (single photo and/or gallery)
const storedPaths = (r) => (r ? [...new Set([...(r.images || []), r.image_path].filter(Boolean))] : [])

const uploadOne = async (companyId, file) => {
  const path = `${companyId}/${crypto.randomUUID()}.${extFor(file)}`
  const up = await supabase.storage.from(IMAGES_BUCKET)
    .upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
  if (up.error) throw up.error
  return path
}

export default function ListEditor({ config, companyId }) {
  const toast = useToast()
  const [rows, setRows] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [adding, setAdding] = useState(false)
  const [moving, setMoving] = useState(false)

  const fetchRows = useCallback(() => supabase
    .from(config.table).select('*')
    .eq('company_id', companyId)
    .order('sort_order').order('created_at'), [config.table, companyId])

  const apply = ({ data, error }) => {
    if (error) setLoadError(arabicError(error))
    else { setRows(data); setLoadError('') }
  }

  const load = async () => apply(await fetchRows())

  useEffect(() => {
    let alive = true
    fetchRows().then((res) => { if (alive) apply(res) })
    return () => { alive = false }
  }, [fetchRows])

  const move = async (index, dir) => {
    const target = index + dir
    if (moving || target < 0 || target >= rows.length) return
    const list = [...rows]
    ;[list[index], list[target]] = [list[target], list[index]]
    setRows(list) // show the new order right away
    setMoving(true)
    try {
      const changes = list
        .map((r, i) => ({ id: r.id, sort_order: i + 1, old: r.sort_order }))
        .filter((c) => c.sort_order !== c.old)
      const results = await Promise.all(changes.map((c) =>
        supabase.from(config.table).update({ sort_order: c.sort_order }).eq('id', c.id).select('id')))
      const bad = results.find((r) => r.error || !r.data?.length)
      if (bad) throw bad.error || new Error('permission')
    } catch (e) {
      toast(arabicError(e), 'error')
    } finally {
      await load()
      setMoving(false)
    }
  }

  const nextOrder = rows?.length ? Math.max(...rows.map((r) => r.sort_order)) + 1 : 1

  return (
    <Section
      title={config.title}
      hint={config.hint}
      actions={rows && !adding && (
        <button className="adm-btn adm-btn-primary" onClick={() => setAdding(true)}>
          <span aria-hidden="true">＋</span> {config.addLabel}
        </button>
      )}
    >
      {loadError && (
        <div className="adm-alert">
          {loadError} <button className="adm-btn adm-btn-ghost" onClick={load}>جرّب تاني</button>
        </div>
      )}
      {!rows && !loadError && <p className="adm-hint">جاري التحميل…</p>}
      {rows && rows.length === 0 && !adding && <p className="adm-empty">{config.emptyText}</p>}

      <div className="adm-list">
        {rows?.map((row, i) => (
          <ItemCard key={row.id} config={config} row={row} index={i} count={rows.length}
            companyId={companyId} moving={moving} onMove={(dir) => move(i, dir)} onChanged={load} />
        ))}
        {adding && (
          <ItemCard config={config} row={null} index={rows.length} count={rows.length + 1}
            companyId={companyId} nextOrder={nextOrder}
            onChanged={async () => { await load(); setAdding(false) }}
            onCancelNew={() => setAdding(false)} />
        )}
      </div>
    </Section>
  )
}

function ItemCard({ config, row, index, count, companyId, nextOrder, moving, onMove, onChanged, onCancelNew }) {
  const toast = useToast()
  const isNew = !row
  const hasGallery = !!config.hasGallery
  const original = useMemo(() => (row ? config.fromRow(row) : config.empty()), [row, config])
  const [draft, setDraft] = useState(original)
  const [saving, setSaving] = useState(false)
  const [preparing, setPreparing] = useState(false)
  const fileInput = useRef(null)

  const newPhotos = hasGallery && draft.photos.some((p) => p.file)
  const dirty = !sameJson(config.toRow(draft), config.toRow(original)) || !!draft.file || newPhotos
  useDirtyFlag(`${config.table}:${row?.id || 'new'}`, dirty)

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }))
  const setPhotos = (fn) => setDraft((d) => ({ ...d, photos: fn(d.photos) }))

  const clearPreview = () => { if (draft.preview) URL.revokeObjectURL(draft.preview) }
  const clearAll = () => {
    clearPreview()
    if (hasGallery) revokePhotos(draft.photos)
  }

  const pickImage = async (file) => {
    if (!file) return
    setPreparing(true)
    try {
      const blob = await compressImage(file)
      clearPreview()
      set({ file: blob, preview: URL.createObjectURL(blob) })
    } catch (e) {
      toast(e.message === 'too-big'
        ? 'الصورة كبيرة أوي حتى بعد التصغير. جرّب صورة تانية.'
        : 'الصورة دي مش مدعومة. جرّب صورة JPG أو PNG.', 'error')
    } finally {
      setPreparing(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const removeImage = () => {
    clearPreview()
    set({ file: null, preview: null, image_path: null })
  }

  const save = async () => {
    const problem = config.validate(draft)
    if (problem) return toast(problem, 'error')
    setSaving(true)
    const uploaded = []
    try {
      const cols = config.toRow(draft)

      if (config.hasImage && draft.file) {
        const path = await uploadOne(companyId, draft.file)
        uploaded.push(path)
        cols.image_path = path
      }

      if (hasGallery) {
        const settled = await Promise.allSettled(draft.photos.map(async (ph) => {
          if (!ph.file) return ph.path
          const path = await uploadOne(companyId, ph.file)
          uploaded.push(path)
          return path
        }))
        const failed = settled.find((r) => r.status === 'rejected')
        if (failed) throw failed.reason
        cols.images = settled.map((r) => r.value)
        cols.image_path = cols.images[0] || null
      }

      const res = isNew
        ? await supabase.from(config.table).insert({ ...cols, company_id: companyId, sort_order: nextOrder }).select()
        : await supabase.from(config.table).update(cols).eq('id', row.id).select()
      if (res.error) throw res.error
      if (!res.data?.length) throw new Error('permission')

      // Photos replaced or removed -> delete them from Storage
      if (config.hasImage || hasGallery) {
        const keep = storedPaths(cols)
        const stale = storedPaths(row).filter((p) => !keep.includes(p))
        if (stale.length) {
          const rm = await supabase.storage.from(IMAGES_BUCKET).remove(stale)
          if (rm.error) console.warn('[admin] could not delete old images', stale, rm.error)
        }
      }

      clearAll()
      setDraft(config.fromRow(res.data[0]))
      toast(isNew ? 'اتضاف ✓' : 'اتحفظ ✓')
      onChanged()
    } catch (e) {
      if (uploaded.length) await supabase.storage.from(IMAGES_BUCKET).remove(uploaded)
      toast(arabicError(e), 'error')
    } finally {
      setSaving(false)
    }
  }

  const undo = () => {
    clearAll()
    setDraft(original)
  }

  const remove = async () => {
    if (isNew) {
      clearAll()
      return onCancelNew()
    }
    const name = config.label(original) || 'العنصر ده'
    if (!window.confirm(`متأكد إنك عايز تمسح "${name}"؟ مش هينفع ترجّعه.`)) return
    setSaving(true)
    try {
      const res = await supabase.from(config.table).delete().eq('id', row.id).select('id')
      if (res.error) throw res.error
      if (!res.data?.length) throw new Error('permission')
      const paths = storedPaths(row)
      if (paths.length) {
        const rm = await supabase.storage.from(IMAGES_BUCKET).remove(paths)
        if (rm.error) console.warn('[admin] could not delete images', paths, rm.error)
      }
      clearAll()
      toast('اتمسح ✓')
      onChanged()
    } catch (e) {
      toast(arabicError(e), 'error')
      setSaving(false)
    }
  }

  const shownImage = draft.preview || imageUrl(draft.image_path)
  const { Fields } = config

  return (
    <article className={`adm-item ${dirty ? 'is-dirty' : ''} ${isNew ? 'is-new' : ''}`}>
      <div className="adm-item-head">
        <span className="adm-num">{index + 1}</span>
        <strong className="adm-item-title">{config.label(draft) || (isNew ? 'جديد' : '—')}</strong>
        {dirty && <span className="adm-badge">مش محفوظ</span>}
        {!isNew && (
          <div className="adm-move">
            <button className="adm-btn adm-btn-icon" onClick={() => onMove(-1)} disabled={moving || index === 0}
              aria-label="طلّعه لفوق" title="طلّعه لفوق">⬆️</button>
            <button className="adm-btn adm-btn-icon" onClick={() => onMove(1)} disabled={moving || index === count - 1}
              aria-label="نزّله لتحت" title="نزّله لتحت">⬇️</button>
          </div>
        )}
      </div>

      {config.hasImage && (
        <div className="adm-image">
          <div className="adm-image-box">
            {shownImage
              ? <img src={shownImage} alt="" />
              : <div className="adm-image-empty"><Icon n="building" s={40} /><span>مفيش صورة</span></div>}
          </div>
          <div className="adm-image-actions">
            <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden
              onChange={(e) => pickImage(e.target.files?.[0])} />
            <button type="button" className="adm-btn adm-btn-ghost" disabled={preparing || saving}
              onClick={() => fileInput.current?.click()}>
              {preparing ? 'جاري تجهيز الصورة…' : shownImage ? '🖼️ غيّر الصورة' : '🖼️ اختار صورة'}
            </button>
            {shownImage && (
              <button type="button" className="adm-btn adm-btn-ghost" disabled={preparing || saving} onClick={removeImage}>
                شيل الصورة
              </button>
            )}
          </div>
        </div>
      )}

      {hasGallery && (
        <GalleryField photos={draft.photos} onChange={setPhotos} disabled={saving} onBusy={setPreparing} />
      )}

      <Fields draft={draft} set={set} />

      <div className="adm-item-actions">
        <button className="adm-btn adm-btn-primary" onClick={save} disabled={saving || preparing || (!dirty && !isNew)}>
          {saving ? (newPhotos ? 'جاري رفع الصور…' : 'جاري الحفظ…') : isNew ? '✓ إضافة' : '✓ حفظ'}
        </button>
        {dirty && !isNew && (
          <button className="adm-btn adm-btn-ghost" onClick={undo} disabled={saving}>تراجع</button>
        )}
        <button className="adm-btn adm-btn-danger" onClick={remove} disabled={saving}>
          {isNew ? 'إلغاء' : '🗑️ مسح'}
        </button>
      </div>
    </article>
  )
}
