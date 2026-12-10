-- MAS TECH — seed from web/src/data/companies.js
-- Safe to re-run: skips anything that already exists.

-- ============ Companies ============

insert into public.companies (
  id, name,
  tagline_ar, tagline_en, headline_ar, headline_en, highlight_ar, highlight_en,
  intro_ar, intro_en, about_ar, about_en, address_ar, address_en,
  phone, whatsapp, email, map_lat, map_lng, facebook_url, instagram_url, brands
) values
(
  'mastech', 'MAS TECH',
  'ماس تك للمقاولات والأعمال الهندسية', 'MAS TECH for contracting and engineering works',
  'حلول تكييف وهندسة', 'HVAC & engineering',
  'بمعايير عالمية', 'built to global standards',
  'من المعاينة والتصميم لحد التركيب والصيانة، فريقنا بيسلّمك نظام تكييف شغال بكفاءة ويعيش معاك سنين.',
  'From survey and design to installation and maintenance, our team delivers efficient AC systems built to last.',
  'ماس تك شركة متخصصة في المقاولات والأعمال الهندسية، وفي توريد وتركيب وصيانة أنظمة التكييف للمنازل والشركات، بفريق فني مدرّب وخبرة سنين في السوق المصري.',
  'MAS TECH specializes in contracting and engineering works, and in supplying, installing and maintaining AC systems for homes and businesses, with a trained team and years of experience in the Egyptian market.',
  'عمارات الدلتا، الأردنية، العاشر من رمضان', 'Delta Buildings, Al-Ordoneya, 10th of Ramadan City',
  '201009359512', '201009359512', 'engineering366944@gmail.com',
  30.2876633, 31.7493192,
  null, 'https://www.instagram.com/mastech.elalamia/',
  array['Carrier', 'Sharp', 'LG', 'Midea', 'Daikin', 'Gree']
),
(
  'elalamia', 'ELALAMIA',
  'العالمية للمقاولات والأعمال الكهروميكانيكية', 'ELALAMIA for contracting and electromechanical works',
  'نبني مشاريعك', 'We build your projects',
  'من الأساس للتسليم', 'from ground to handover',
  'مقاولات وأعمال كهروميكانيكية وتكييف مركزي للمباني الكبيرة والمصانع، بجودة تنفيذ والتزام بالمواعيد.',
  'Contracting, electromechanical works and central AC for large buildings and factories, delivered on time.',
  'العالمية متخصصة في المقاولات والأعمال الكهروميكانيكية ومشاريع التكييف المركزي للمباني الكبيرة والمصانع، من التصميم لحد التسليم.',
  'ELALAMIA specializes in contracting, electromechanical works and central AC projects for large buildings and factories, from design to handover.',
  'القاهرة، مصر', 'Cairo, Egypt',
  '201000000000', '201000000000', 'info@elalamia.com',
  null, null,
  null, 'https://www.instagram.com/mastech.elalamia/',
  array['Carrier', 'Trane', 'Daikin', 'York', 'Schneider', 'ABB']
)
on conflict (id) do nothing;

-- ============ Stats ============

insert into public.stats (company_id, value, label_ar, label_en, sort_order)
select v.* from (values
  ('mastech', '10+', 'سنين خبرة', 'Years of experience', 1),
  ('mastech', '500+', 'مشروع منفّذ', 'Projects done', 2),
  ('mastech', '24/7', 'دعم وصيانة', 'Support & maintenance', 3),
  ('elalamia', '15+', 'سنين خبرة', 'Years of experience', 1),
  ('elalamia', '120+', 'مشروع كبير', 'Large projects', 2),
  ('elalamia', '100%', 'التزام بالمواعيد', 'On-time delivery', 3)
) as v(company_id, value, label_ar, label_en, sort_order)
where not exists (select 1 from public.stats s where s.company_id = v.company_id);

-- ============ Services ============

insert into public.services (company_id, icon, title_ar, title_en, text_ar, text_en, sort_order)
select v.* from (values
  ('mastech', 'install', 'توريد وتركيب', 'Supply & Installation', 'توريد وتركيب كل أنواع التكييفات بأعلى جودة.', 'Supplying and installing all AC types with top quality.', 1),
  ('mastech', 'shield', 'صيانة دورية', 'Maintenance', 'صيانة وتنظيف دوري يطوّل عمر الجهاز.', 'Regular service and cleaning that extends unit life.', 2),
  ('mastech', 'snow', 'شحن فريون', 'Freon Recharge', 'كشف تسريب وشحن فريون أصلي.', 'Leak detection and genuine freon recharge.', 3),
  ('mastech', 'building', 'تكييف مركزي', 'Central AC', 'حلول تكييف مركزي للشركات والمولات.', 'Central AC solutions for offices and malls.', 4),
  ('elalamia', 'crane', 'مقاولات عامة', 'General Contracting', 'تنفيذ مشاريع إنشائية بجودة عالية.', 'High-quality construction projects.', 1),
  ('elalamia', 'bolt', 'أعمال كهربائية', 'Electrical Works', 'تأسيس وتشطيب الأعمال الكهربائية.', 'Electrical installation and finishing.', 2),
  ('elalamia', 'factory', 'تكييف مركزي و VRF', 'Central & VRF', 'أنظمة تكييف مركزي للمباني والمصانع.', 'Central systems for buildings and factories.', 3),
  ('elalamia', 'contract', 'عقود صيانة', 'Maintenance Contracts', 'عقود صيانة سنوية للشركات.', 'Annual maintenance contracts for companies.', 4)
) as v(company_id, icon, title_ar, title_en, text_ar, text_en, sort_order)
where not exists (select 1 from public.services s where s.company_id = v.company_id);

-- ============ Projects ============

insert into public.projects (company_id, title_ar, title_en, category_ar, category_en, sort_order)
select v.* from (values
  ('mastech', 'فيلا - التجمع الخامس', 'Villa - Fifth Settlement', 'سكني', 'Residential', 1),
  ('mastech', 'مكاتب إدارية - مدينة نصر', 'Offices - Nasr City', 'تجاري', 'Commercial', 2),
  ('mastech', 'مطعم - الشيخ زايد', 'Restaurant - Sheikh Zayed', 'تجاري', 'Commercial', 3),
  ('elalamia', 'مول تجاري - أكتوبر', 'Mall - October', 'مركزي', 'Central', 1),
  ('elalamia', 'مصنع - العاشر من رمضان', 'Factory - 10th of Ramadan', 'صناعي', 'Industrial', 2),
  ('elalamia', 'مستشفى خاص - المعادي', 'Private Hospital - Maadi', 'كهروميكانيكال', 'Electromechanical', 3)
) as v(company_id, title_ar, title_en, category_ar, category_en, sort_order)
where not exists (select 1 from public.projects p where p.company_id = v.company_id);
