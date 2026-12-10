// All website content lives here. Later the admin dashboard will edit this data (Supabase).
// Each text has { ar, en }. Logos live in public/logos/. Service icons: see src/icons.jsx

export const companies = {
  mastech: {
    id: 'mastech',
    name: 'MAS TECH',
    logo: '/logos/mastech.svg',
    icon: '/logos/mastech-icon.svg',
    colors: { primary: '#1677d2', dark: '#0b2d5c', accent: '#4fc3f7', secondary: '#f7931e' },
    phone: '201009359512',
    whatsapp: '201009359512',
    social: { facebook: '', instagram: 'https://www.instagram.com/mastech.elalamia/' },
    email: 'engineering366944@gmail.com',
    address: { ar: 'عمارات الدلتا، الأردنية، العاشر من رمضان', en: 'Delta Buildings, Al-Ordoneya, 10th of Ramadan City' },
    location: { lat: 30.2876633, lng: 31.7493192 },
    tagline: { ar: 'ماس تك للمقاولات والأعمال الهندسية', en: 'MAS TECH for contracting and engineering works' },
    headline: { ar: 'حلول تكييف وهندسة', en: 'HVAC & engineering' },
    highlight: { ar: 'بمعايير عالمية', en: 'built to global standards' },
    intro: {
      ar: 'من المعاينة والتصميم لحد التركيب والصيانة، فريقنا بيسلّمك نظام تكييف شغال بكفاءة ويعيش معاك سنين.',
      en: 'From survey and design to installation and maintenance, our team delivers efficient AC systems built to last.',
    },
    about: {
      ar: 'ماس تك شركة متخصصة في المقاولات والأعمال الهندسية، وفي توريد وتركيب وصيانة أنظمة التكييف للمنازل والشركات، بفريق فني مدرّب وخبرة سنين في السوق المصري.',
      en: 'MAS TECH specializes in contracting and engineering works, and in supplying, installing and maintaining AC systems for homes and businesses, with a trained team and years of experience in the Egyptian market.',
    },
    stats: [
      { value: '10+', label: { ar: 'سنين خبرة', en: 'Years of experience' } },
      { value: '500+', label: { ar: 'مشروع منفّذ', en: 'Projects done' } },
      { value: '24/7', label: { ar: 'دعم وصيانة', en: 'Support & maintenance' } },
    ],
    services: [
      { icon: 'building', title: { ar: 'تكييف مركزي', en: 'Central AC' }, text: { ar: 'حلول تكييف مركزي للشركات والمولات.', en: 'Central AC solutions for offices and malls.' } },
      { icon: 'install', title: { ar: 'توريد وتركيب', en: 'Supply & Installation' }, text: { ar: 'توريد وتركيب كل أنواع التكييفات بأعلى جودة.', en: 'Supplying and installing all AC types with top quality.' } },
      { icon: 'shield', title: { ar: 'صيانة دورية', en: 'Maintenance' }, text: { ar: 'صيانة وتنظيف دوري يطوّل عمر الجهاز.', en: 'Regular service and cleaning that extends unit life.' } },
      { icon: 'snow', title: { ar: 'شحن فريون', en: 'Freon Recharge' }, text: { ar: 'كشف تسريب وشحن فريون أصلي.', en: 'Leak detection and genuine freon recharge.' } },
    ],
    brands: ['Carrier', 'Sharp', 'LG', 'Midea', 'Daikin', 'Gree'],
    projects: [
      { image: '', title: { ar: 'فيلا - التجمع الخامس', en: 'Villa - Fifth Settlement' }, category: { ar: 'سكني', en: 'Residential' } },
      { image: '', title: { ar: 'مكاتب إدارية - مدينة نصر', en: 'Offices - Nasr City' }, category: { ar: 'تجاري', en: 'Commercial' } },
      { image: '', title: { ar: 'مطعم - الشيخ زايد', en: 'Restaurant - Sheikh Zayed' }, category: { ar: 'تجاري', en: 'Commercial' } },
    ],
  },

  elalamia: {
    id: 'elalamia',
    name: 'ELALAMIA',
    logo: '/logos/elalamia.svg',
    icon: '/logos/elalamia-icon.svg',
    colors: { primary: '#d62828', dark: '#2b2b2b', accent: '#e0b84a', secondary: '#c9a227' },
    phone: '201009359512',
    whatsapp: '201009359512',
    social: { facebook: '', instagram: 'https://www.instagram.com/mastech.elalamia/' },
    email: 'engineering366944@gmail.com',
    address: { ar: 'عمارات الدلتا، الأردنية، العاشر من رمضان', en: 'Delta Buildings, Al-Ordoneya, 10th of Ramadan City' },
    location: { lat: 30.2876633, lng: 31.7493192 },
    tagline: { ar: 'العالمية للمقاولات والأعمال الكهروميكانيكية', en: 'ELALAMIA for contracting and electromechanical works' },
    headline: { ar: 'نبني مشاريعك', en: 'We build your projects' },
    highlight: { ar: 'من الأساس للتسليم', en: 'from ground to handover' },
    intro: {
      ar: 'مقاولات وأعمال كهروميكانيكية وتكييف مركزي للمباني الكبيرة والمصانع، بجودة تنفيذ والتزام بالمواعيد.',
      en: 'Contracting, electromechanical works and central AC for large buildings and factories, delivered on time.',
    },
    about: {
      ar: 'العالمية متخصصة في المقاولات والأعمال الكهروميكانيكية ومشاريع التكييف المركزي للمباني الكبيرة والمصانع، من التصميم لحد التسليم.',
      en: 'ELALAMIA specializes in contracting, electromechanical works and central AC projects for large buildings and factories, from design to handover.',
    },
    stats: [
      { value: '15+', label: { ar: 'سنين خبرة', en: 'Years of experience' } },
      { value: '120+', label: { ar: 'مشروع كبير', en: 'Large projects' } },
      { value: '100%', label: { ar: 'التزام بالمواعيد', en: 'On-time delivery' } },
    ],
    services: [
      { icon: 'factory', title: { ar: 'تكييف مركزي و VRF', en: 'Central & VRF' }, text: { ar: 'أنظمة تكييف مركزي للمباني والمصانع.', en: 'Central systems for buildings and factories.' } },
      { icon: 'crane', title: { ar: 'مقاولات عامة', en: 'General Contracting' }, text: { ar: 'تنفيذ مشاريع إنشائية بجودة عالية.', en: 'High-quality construction projects.' } },
      { icon: 'bolt', title: { ar: 'أعمال كهربائية', en: 'Electrical Works' }, text: { ar: 'تأسيس وتشطيب الأعمال الكهربائية.', en: 'Electrical installation and finishing.' } },
      { icon: 'contract', title: { ar: 'عقود صيانة', en: 'Maintenance Contracts' }, text: { ar: 'عقود صيانة سنوية للشركات.', en: 'Annual maintenance contracts for companies.' } },
    ],
    brands: ['Carrier', 'Trane', 'Daikin', 'York', 'Schneider', 'ABB'],
    projects: [
      { image: '', title: { ar: 'مول تجاري - أكتوبر', en: 'Mall - October' }, category: { ar: 'مركزي', en: 'Central' } },
      { image: '', title: { ar: 'مصنع - العاشر من رمضان', en: 'Factory - 10th of Ramadan' }, category: { ar: 'صناعي', en: 'Industrial' } },
      { image: '', title: { ar: 'مستشفى خاص - المعادي', en: 'Private Hospital - Maadi' }, category: { ar: 'كهروميكانيكال', en: 'Electromechanical' } },
    ],
  },
}
