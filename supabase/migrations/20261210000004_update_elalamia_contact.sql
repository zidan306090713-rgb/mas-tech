-- Sync ELALAMIA contact info with the latest companies.js (phone, email, address, map)
update public.companies set
  phone = '201009359512',
  whatsapp = '201009359512',
  email = 'engineering366944@gmail.com',
  address_ar = 'عمارات الدلتا، الأردنية، العاشر من رمضان',
  address_en = 'Delta Buildings, Al-Ordoneya, 10th of Ramadan City',
  map_lat = 30.2876633,
  map_lng = 31.7493192
where id = 'elalamia';

select id, phone, email, address_ar, map_lat, map_lng from public.companies order by id;
