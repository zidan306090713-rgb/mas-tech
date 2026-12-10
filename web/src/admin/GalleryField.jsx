import { useRef, useState } from 'react'
import { imageUrl } from '../lib/supabase'
import { compressImage } from './utils'
import { useToast } from './state'
import './gallery-admin.css'

// Row from Supabase -> list of photos for the editor (old rows only have image_path)
export const photosFromRow = (r) =>
  (r.images?.length ? r.images : r.image_path ? [r.image_path] : [])
    .map((path) => ({ key: path, path, file: null, preview: null }))

export const revokePhotos = (list) => list?.forEach((p) => p.preview && URL.revokeObjectURL(p.preview))

/*
  Photo gallery editor. photos = [{ key, path, file, preview }]
  path = already in Storage, file = new photo (uploaded on save).
  onChange receives an updater: (list) => newList
*/
export default function GalleryField({ photos, onChange, disabled, onBusy }) {
  const toast = useToast()
  const input = useRef(null)
  const [left, setLeft] = useState(0)

  const add = async (fileList) => {
    const files = [...(fileList || [])]
    if (input.current) input.current.value = ''
    if (!files.length) return
    onBusy(true)
    setLeft(files.length)
    let bad = 0
    for (const f of files) {
      try {
        const blob = await compressImage(f)
        const ph = { key: crypto.randomUUID(), path: null, file: blob, preview: URL.createObjectURL(blob) }
        onChange((list) => [...list, ph])
      } catch {
        bad += 1
      }
      setLeft((n) => n - 1)
    }
    setLeft(0)
    onBusy(false)
    if (bad) toast(`${bad} صورة متضافتش: يا إما نوعها مش مدعوم يا إما كبيرة أوي.`, 'error')
  }

  const move = (key, dir) => onChange((list) => {
    const i = list.findIndex((p) => p.key === key)
    const t = i + dir
    if (i < 0 || t < 0 || t >= list.length) return list
    const copy = [...list]
    ;[copy[i], copy[t]] = [copy[t], copy[i]]
    return copy
  })

  const makeCover = (key) => onChange((list) => {
    const ph = list.find((p) => p.key === key)
    return ph ? [ph, ...list.filter((p) => p.key !== key)] : list
  })

  const remove = (ph) => {
    onChange((list) => list.filter((p) => p.key !== ph.key))
    if (ph.preview) URL.revokeObjectURL(ph.preview)
  }

  const busy = disabled || left > 0

  return (
    <div className="adm-field">
      <span className="adm-label">صور المشروع</span>
      <small className="adm-hint">
        أول صورة هي الغلاف اللي بيظهر على الكارت. تقدر تختار كذا صورة مرة واحدة، والصور الجديدة بتترفع لما تدوس حفظ.
      </small>
      <div className="adm-gallery">
        {photos.map((ph, i) => (
          <figure key={ph.key} className={`adm-ph ${i === 0 ? 'is-cover' : ''}`}>
            <img src={ph.preview || imageUrl(ph.path)} alt="" />
            {i === 0 && <span className="adm-ph-badge">⭐ الغلاف</span>}
            {ph.file && <span className="adm-ph-new">جديدة</span>}
            <div className="adm-ph-tools">
              {i > 0 && (
                <button type="button" title="خليها الغلاف" aria-label="خليها الغلاف" disabled={busy}
                  onClick={() => makeCover(ph.key)}>⭐</button>
              )}
              <button type="button" title="قدّمها" aria-label="قدّمها" disabled={busy || i === 0}
                onClick={() => move(ph.key, -1)}>→</button>
              <button type="button" title="أخّرها" aria-label="أخّرها" disabled={busy || i === photos.length - 1}
                onClick={() => move(ph.key, 1)}>←</button>
              <button type="button" className="danger" title="امسحها" aria-label="امسحها" disabled={busy}
                onClick={() => remove(ph)}>🗑️</button>
            </div>
          </figure>
        ))}
        <button type="button" className="adm-ph-add" disabled={busy} onClick={() => input.current?.click()}>
          <span aria-hidden="true">＋</span>
          {left > 0 ? `جاري تجهيز ${left}…` : 'ضيف صور'}
        </button>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/*" multiple hidden
        onChange={(e) => add(e.target.files)} />
      {photos.length > 0 && <small className="adm-hint">{photos.length} صورة</small>}
    </div>
  )
}
