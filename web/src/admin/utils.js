// Helpers for the admin dashboard: phone numbers, map links, URLs, images.

// Arabic-Indic (٠-٩) and Persian (۰-۹) digits -> 0-9
export const normDigits = (s = '') =>
  String(s)
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660)
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x06f0)

// ---------- Phone ----------

// "010 0935 9512" / "+20 100..." / "00201..." -> "201009359512"
export function toIntlPhone(input) {
  let d = normDigits(input).replace(/[\s\-().]/g, '')
  if (d.startsWith('+')) d = d.slice(1)
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('0')) d = '20' + d.slice(1)
  return d
}

// "201009359512" -> "01009359512"
export const toLocalPhone = (intl = '') => (intl.startsWith('20') ? '0' + intl.slice(2) : intl)

export const isEgyptMobile = (intl) => /^201[0125][0-9]{8}$/.test(intl)
export const isEgyptPhone = (intl) => /^20[0-9]{9,10}$/.test(intl)

// ---------- Map ----------

const inRange = (lat, lng) => Math.abs(lat) <= 90 && Math.abs(lng) <= 180

// Accepts a long Google Maps link or plain "30.28, 31.74" (copied by right-click in Google Maps).
// Returns { lat, lng } or { error: 'short' | 'notfound' }
export function parseMapInput(raw) {
  let s = normDigits(raw).trim()
  if (!s) return { error: 'notfound' }
  try { s = decodeURIComponent(s) } catch { /* keep as is */ }
  if (/goo\.gl|maps\.app|g\.co\//i.test(s)) return { error: 'short' }

  const num = '(-?\\d{1,3}(?:\\.\\d+)?)'
  const patterns = [
    new RegExp(`!3d${num}!4d${num}`), // exact pin of a place
    new RegExp(`[?&](?:q|query|ll|destination|center|daddr)=${num}\\s*,\\s*${num}`),
    new RegExp(`@${num},${num}`), // map view center
    new RegExp(`^\\(?\\s*${num}\\s*[,،]\\s*${num}\\s*\\)?$`), // plain coordinates
    new RegExp(`(-?\\d{1,2}\\.\\d{3,})\\s*,\\s*(-?\\d{1,3}\\.\\d{3,})`), // last resort
  ]
  for (const re of patterns) {
    const m = s.match(re)
    if (m) {
      const lat = parseFloat(m[1])
      const lng = parseFloat(m[2])
      if (inRange(lat, lng)) return { lat, lng }
    }
  }
  return { error: 'notfound' }
}

export const isValidLatLng = (lat, lng) =>
  Number.isFinite(lat) && Number.isFinite(lng) && inRange(lat, lng)

// ---------- Links / email ----------

// "instagram.com/x" -> "https://instagram.com/x"; returns null if invalid
export function normalizeUrl(input) {
  const s = (input || '').trim()
  if (!s) return ''
  const withProto = /^https?:\/\//i.test(s) ? s : `https://${s}`
  try {
    const u = new URL(withProto)
    return u.hostname.includes('.') ? u.href : null
  } catch {
    return null
  }
}

export const isValidEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

// ---------- Images ----------

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
// Original photo before compression (phone photos can be big; they get resized to < 5 MB)
const MAX_ORIGINAL_BYTES = 25 * 1024 * 1024

// Resize to max 1600px and convert to webp (or jpeg if the browser can't make webp).
export async function compressImage(file, maxSide = 1600) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) throw new Error('unsupported')
  if (file.size > MAX_ORIGINAL_BYTES) throw new Error('too-big')
  let bmp
  try {
    bmp = await createImageBitmap(file)
  } catch {
    throw new Error('unsupported')
  }
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height)
  bmp.close?.()

  const toBlob = (type, q) => new Promise((resolve) => canvas.toBlob(resolve, type, q))
  let blob = await toBlob('image/webp', 0.82)
  if (!blob || blob.type !== 'image/webp') blob = await toBlob('image/jpeg', 0.85)
  if (!blob) throw new Error('unsupported')
  if (blob.size > MAX_IMAGE_BYTES) throw new Error('too-big')
  return blob
}

export const extFor = (blob) => (blob.type === 'image/webp' ? 'webp' : 'jpg')

// ---------- Errors ----------

export function arabicError(err) {
  const msg = String(err?.message || err || '')
  if (/Invalid login credentials/i.test(msg)) return 'الإيميل أو الباسورد غلط.'
  if (/Email not confirmed/i.test(msg)) return 'الإيميل ده لسه ما اتأكدش.'
  if (/Failed to fetch|NetworkError|network|AbortError|timeout/i.test(msg)) return 'فيه مشكلة في الاتصال بالإنترنت. جرّب تاني.'
  if (/JWT|session|not authorized|permission|row-level security|42501|PGRST301/i.test(msg)) return 'الجلسة خلصت أو مش مسموحلك. اخرج وادخل تاني.'
  if (/check constraint/i.test(msg)) return 'فيه بيانات مش مظبوطة. راجع الخانات.'
  if (/mime|file type/i.test(msg)) return 'نوع الصورة مش مسموح. استخدم JPG أو PNG أو WEBP.'
  if (/size|too large|exceeded/i.test(msg)) return 'الصورة كبيرة أوي (الحد 5 ميجا).'
  return 'حصل خطأ. جرّب تاني، ولو المشكلة فضلت كلّم المطوّر.'
}
