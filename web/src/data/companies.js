// All website content lives here. Later the admin dashboard will edit this data (Supabase).
// Each text has { ar, en }. logo: put a file in public/logos/ and write '/logos/name.png'.

export const companies = {
  mastech: {
    id: 'mastech',
    name: 'MAS TECH',
    logo: '',
    initials: 'MT',
    colors: { primary: '#0ea5e9', dark: '#0b1e3f', accent: '#38bdf8' },
    phone: '201000000000',
    email: 'info@mastech.com',
    address: { ar: 'القاهرة، مصر', en: 'Cairo, Egypt' },
    tagline: {
      ar: 'حلول تكييف متكاملة لبيتك وشغلك',
      en: 'Complete air-conditioning solutions for your home and business',
    },
    about: {
      ar: 'ماس تك شركة متخصصة في توريد وتركيب وصيانة أجهزة التكييف للمنازل والشركات، بفريق فني مدرّب وخبرة سنين في السوق المصري.',
      en: 'MAS TECH specializes in supplying, installing and maintaining air conditioners for homes and businesses, with a trained technical team and years of experience in the Egyptian market.',
    },
    stats: [
      { value: '10+', label: { ar: 'سنين خبرة', en: 'Years of experience' } },
      { value: '500+', label: { ar: 'مشروع منفّذ', en: 'Projects done' } },
      { value: '24/7', label: { ar: 'دعم وصيانة', en: 'Support & maintenance' } },
    ],
    services: [
      { icon: '🛠️', title: { ar: 'توريد وتركيب', en: 'Supply & Installation' }, text: { ar: 'توريد وتركيب كل أنواع التكييفات بأعلى جودة.', en: 'Supplying and installing all AC types with top quality.' } },
      { icon: '🔧', title: { ar: 'صيانة دورية', en: 'Maintenance' }, text: { ar: 'صيانة وتنظيف دوري يطوّل عمر الجهاز.', en: 'Regular service and cleaning that extends unit life.' } },
      { icon: '❄️', title: { ar: 'شحن فريون', en: 'Freon Recharge' }, text: { ar: 'كشف تسريب وشحن فريون أصلي.', en: 'Leak detection and genuine freon recharge.' } },
      { icon: '🏢', title: { ar: 'تكييف مركزي', en: 'Central AC' }, text: { ar: 'حلول تكييف مركزي للشركات والمولات.', en: 'Central AC solutions for offices and malls.' } },
    ],
    brands: ['Carrier', 'Sharp', 'LG', 'Midea'],
    projects: [
      { image: '', title: { ar: 'فيلا - التجمع الخامس', en: 'Villa - Fifth Settlement' }, category: { ar: 'سكني', en: 'Residential' } },
      { image: '', title: { ar: 'مكاتب إدارية - مدينة نصر', en: 'Offices - Nasr City' }, category: { ar: 'تجاري', en: 'Commercial' } },
      { image: '', title: { ar: 'مطعم - الشيخ زايد', en: 'Restaurant - Sheikh Zayed' }, category: { ar: 'تجاري', en: 'Commercial' } },
    ],
  },

  elalamaia: {
    id: 'elalamaia',
    name: 'ELALAMAIA',
    logo: '',
    initials: 'EA',
    colors: { primary: '#f97316', dark: '#1c1917', accent: '#fb923c' },
    phone: '201000000000',
    email: 'info@elalamaia.com',
    address: { ar: 'القاهرة، مصر', en: 'Cairo, Egypt' },
    tagline: {
      ar: 'العالمية.. خبرة كبيرة في مشاريع التكييف',
      en: 'ELALAMAIA.. big experience in AC projects',
    },
    about: {
      ar: 'العالمية متخصصة في مشاريع التكييف المركزي والـ VRF للمباني الكبيرة والمصانع، من التصميم لحد التسليم.',
      en: 'ELALAMAIA specializes in central and VRF air-conditioning projects for large buildings and factories, from design to handover.',
    },
    stats: [
      { value: '15+', label: { ar: 'سنين خبرة', en: 'Years of experience' } },
      { value: '120+', label: { ar: 'مشروع كبير', en: 'Large projects' } },
      { value: '100%', label: { ar: 'التزام بالمواعيد', en: 'On-time delivery' } },
    ],
    services: [
      { icon: '🏭', title: { ar: 'تكييف مركزي و VRF', en: 'Central & VRF' }, text: { ar: 'أنظمة تكييف مركزي للمباني والمصانع.', en: 'Central systems for buildings and factories.' } },
      { icon: '🌬️', title: { ar: 'دكت سبليت', en: 'Ducted Split' }, text: { ar: 'تصميم وتنفيذ مجاري الهواء.', en: 'Design and installation of duct systems.' } },
      { icon: '📐', title: { ar: 'تصميم المشاريع', en: 'Project Design' }, text: { ar: 'حساب الأحمال وتصميم النظام المناسب.', en: 'Load calculation and system design.' } },
      { icon: '📋', title: { ar: 'عقود صيانة', en: 'Maintenance Contracts' }, text: { ar: 'عقود صيانة سنوية للشركات.', en: 'Annual maintenance contracts for companies.' } },
    ],
    brands: ['Carrier', 'Trane', 'Daikin', 'York'],
    projects: [
      { image: '', title: { ar: 'مول تجاري - أكتوبر', en: 'Mall - October' }, category: { ar: 'مركزي', en: 'Central' } },
      { image: '', title: { ar: 'مصنع - العاشر من رمضان', en: 'Factory - 10th of Ramadan' }, category: { ar: 'صناعي', en: 'Industrial' } },
      { image: '', title: { ar: 'مستشفى خاص - المعادي', en: 'Private Hospital - Maadi' }, category: { ar: 'VRF', en: 'VRF' } },
    ],
  },
}
