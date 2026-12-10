import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// null when keys are missing -> the site silently uses companies.js
export const supabase = url && key ? createClient(url, key) : null

export const IMAGES_BUCKET = 'project-images'

export const imageUrl = (path) =>
  path && supabase ? supabase.storage.from(IMAGES_BUCKET).getPublicUrl(path).data.publicUrl : ''
