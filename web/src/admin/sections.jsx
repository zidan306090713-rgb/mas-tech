import { photosFromRow } from './GalleryField'
import ListEditor from './ListEditor'
import { BiField, IconPicker, TextField } from './fields'

const bi = (row, f) => ({ ar: row[`${f}_ar`] || '', en: row[`${f}_en`] || '' })
const cols = (draft, f) => ({ [`${f}_ar`]: draft[f].ar.trim(), [`${f}_en`]: draft[f].en.trim() })
const filled = (v) => v.ar.trim() && v.en.trim()
const E = () => ({ ar: '', en: '' })

// ---------- Stats (numbers on the home page) ----------

const statsConfig = {
  table: 'stats',
  title: '🔢 الأرقام',
  hint: 'أول رقمين بيظهروا في أول الصفحة، والكل بيظهر في قسم "من نحن".',
  addLabel: 'إضافة رقم',
  emptyText: 'مفيش أرقام. دوس "إضافة رقم".',
  empty: () => ({ value: '', label: E() }),
  fromRow: (r) => ({ value: r.value, label: bi(r, 'label') }),
  toRow: (d) => ({ value: d.value.trim(), ...cols(d, 'label') }),
  validate: (d) => (!d.value.trim() ? 'اكتب الرقم (زي 10+).' : !filled(d.label) ? 'اكتب الوصف بالعربي والإنجليزي.' : null),
  label: (d) => [d.value, d.label.ar].filter(Boolean).join(' — '),
  Fields: ({ draft, set }) => (
    <>
      <TextField label="الرقم" hint="زي: 10+ أو 500+ أو 24/7" dir="ltr" required
        value={draft.value} onChange={(v) => set({ value: v })} />
      <BiField label="الوصف" value={draft.label} onChange={(v) => set({ label: v })} />
    </>
  ),
}

// ---------- Services ----------

const servicesConfig = {
  table: 'services',
  title: '🛠️ الخدمات',
  hint: 'الخدمات بتظهر في الموقع بنفس الترتيب ده. استخدم ⬆️⬇️ عشان تغيّر الترتيب.',
  addLabel: 'إضافة خدمة',
  emptyText: 'مفيش خدمات. دوس "إضافة خدمة".',
  empty: () => ({ icon: 'install', title: E(), text: E() }),
  fromRow: (r) => ({ icon: r.icon, title: bi(r, 'title'), text: bi(r, 'text') }),
  toRow: (d) => ({ icon: d.icon, ...cols(d, 'title'), ...cols(d, 'text') }),
  validate: (d) => (!filled(d.title) || !filled(d.text) ? 'اكتب اسم الخدمة ووصفها بالعربي والإنجليزي.' : null),
  label: (d) => d.title.ar,
  Fields: ({ draft, set }) => (
    <>
      <IconPicker value={draft.icon} onChange={(icon) => set({ icon })} />
      <BiField label="اسم الخدمة" value={draft.title} onChange={(v) => set({ title: v })} />
      <BiField label="وصف قصير" multiline value={draft.text} onChange={(v) => set({ text: v })} />
    </>
  ),
}

// ---------- Projects ----------

const projectsConfig = {
  table: 'projects',
  title: '🖼️ المشاريع والصور',
  hint: 'أول مشروع بيظهر كبير في الموقع. الصور بتتصغّر لوحدها قبل الرفع.',
  addLabel: 'إضافة مشروع',
  emptyText: 'مفيش مشاريع. دوس "إضافة مشروع".',
  hasGallery: true,
  empty: () => ({ title: E(), category: E(), photos: [] }),
  fromRow: (r) => ({ title: bi(r, 'title'), category: bi(r, 'category'), photos: photosFromRow(r) }),
  toRow: (d) => {
    const images = d.photos.filter((p) => p.path).map((p) => p.path)
    return { ...cols(d, 'title'), ...cols(d, 'category'), images, image_path: images[0] || null }
  },
  validate: (d) => (!filled(d.title) || !filled(d.category) ? 'اكتب اسم المشروع ونوعه بالعربي والإنجليزي.' : null),
  label: (d) => d.title.ar,
  Fields: ({ draft, set }) => (
    <>
      <BiField label="اسم المشروع" hint="زي: فيلا - التجمع الخامس" value={draft.title} onChange={(v) => set({ title: v })} />
      <BiField label="النوع" hint="زي: سكني / تجاري / صناعي" value={draft.category} onChange={(v) => set({ category: v })} />
    </>
  ),
}

export const StatsEditor = ({ companyId }) => <ListEditor config={statsConfig} companyId={companyId} />
export const ServicesEditor = ({ companyId }) => <ListEditor config={servicesConfig} companyId={companyId} />
export const ProjectsEditor = ({ companyId }) => <ListEditor config={projectsConfig} companyId={companyId} />
