// Helpers for the project photo gallery editor (kept out of GalleryField.jsx for fast refresh)

// Row from Supabase -> list of photos for the editor (old rows only have image_path)
export const photosFromRow = (r) =>
  (r.images?.length ? r.images : r.image_path ? [r.image_path] : [])
    .map((path) => ({ key: path, path, file: null, preview: null }))

export const revokePhotos = (list) => list?.forEach((p) => p.preview && URL.revokeObjectURL(p.preview))
