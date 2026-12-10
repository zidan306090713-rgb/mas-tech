// Loads site content from Supabase and converts it to the same shape as companies.js.
// Any failure (no keys, network, paused project, bad data) -> null, and the caller uses companies.js.
import { companies as fallback } from './companies'
import { supabase, imageUrl } from '../lib/supabase'

const TIMEOUT_MS = 3500
const CACHE_KEY = 'site-data-v1'

const bi = (row, field) => ({ ar: row[`${field}_ar`] ?? '', en: row[`${field}_en`] ?? '' })
const byOrder = (a, b) => a.sort_order - b.sort_order

function toCompany(row, stats, services, projects) {
  const base = fallback[row.id] // logo, icon, colors stay in code
  const own = (list) => list.filter((x) => x.company_id === row.id).sort(byOrder)
  return {
    ...base,
    name: row.name,
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    social: { facebook: row.facebook_url || '', instagram: row.instagram_url || '' },
    address: bi(row, 'address'),
    location: row.map_lat != null && row.map_lng != null ? { lat: row.map_lat, lng: row.map_lng } : null,
    tagline: bi(row, 'tagline'),
    headline: bi(row, 'headline'),
    highlight: bi(row, 'highlight'),
    intro: bi(row, 'intro'),
    about: bi(row, 'about'),
    brands: row.brands || [],
    stats: own(stats).map((s) => ({ value: s.value, label: bi(s, 'label') })),
    services: own(services).map((s) => ({ icon: s.icon, title: bi(s, 'title'), text: bi(s, 'text') })),
    projects: own(projects).map((p) => ({
      image: imageUrl(p.images?.[0] || p.image_path),
      images: (p.images?.length ? p.images : p.image_path ? [p.image_path] : []).map(imageUrl),
      title: bi(p, 'title'),
      category: bi(p, 'category'),
    })),
  }
}

export async function fetchSiteData() {
  if (!supabase) return null
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const q = (table) => supabase.from(table).select('*').abortSignal(ctrl.signal)
    const results = await Promise.all([q('companies'), q('stats'), q('services'), q('projects')])
    const failed = results.find((r) => r.error)
    if (failed) throw failed.error
    const [rows, stats, services, projects] = results.map((r) => r.data)

    const data = {}
    for (const id of Object.keys(fallback)) {
      const row = rows.find((r) => r.id === id)
      if (!row) throw new Error(`missing company ${id}`)
      data[id] = toCompany(row, stats, services, projects)
    }
    return data
  } catch (err) {
    console.warn('[site] Supabase unavailable, using built-in content.', err?.message || err)
    return null
  } finally {
    clearTimeout(timer)
  }
}

export function readCache() {
  try {
    const data = JSON.parse(localStorage.getItem(CACHE_KEY))
    const ok = (x) => x?.name && typeof x.phone === 'string' && typeof x.whatsapp === 'string' &&
      Array.isArray(x.stats) && Array.isArray(x.services) && Array.isArray(x.projects) && Array.isArray(x.brands)
    if (!data || !Object.keys(fallback).every((id) => ok(data[id]))) return null
    // logo / icon / colors always come from the current code, not the cache
    for (const id of Object.keys(fallback)) {
      const { logo, icon, colors } = fallback[id]
      data[id] = { ...data[id], id, logo, icon, colors }
    }
    return data
  } catch {
    return null
  }
}

export function writeCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch {
    /* storage full / private mode: ignore */
  }
}
