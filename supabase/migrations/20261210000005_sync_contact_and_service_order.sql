-- Sync two manual edits from companies.js into Supabase WITHOUT touching anything else
-- (supersedes 20261210000004, which was never applied).
--   1) ELALAMIA contact info = MAS TECH contact info (copied from the live mastech row).
--   2) Central AC service becomes the FIRST service in both companies (other services keep their order).
-- Safe to run more than once.

begin;

-- 1) Contact: only phone / whatsapp / email / address / location of ELALAMIA change.
update public.companies e set
  phone      = m.phone,
  whatsapp   = m.whatsapp,
  email      = m.email,
  address_ar = m.address_ar,
  address_en = m.address_en,
  map_lat    = m.map_lat,
  map_lng    = m.map_lng
from public.companies m
where e.id = 'elalamia' and m.id = 'mastech';

-- 2) Move the central AC service to the top; every other service shifts down by one, same relative order.
with central as (
  select id, company_id from public.services
  where (company_id = 'mastech'  and icon = 'building')
     or (company_id = 'elalamia' and icon = 'factory')
),
ranked as (
  select s.id,
         row_number() over (
           partition by s.company_id
           order by (s.id = c.id) desc, s.sort_order, s.created_at
         ) as new_order
  from public.services s
  join central c on c.company_id = s.company_id
)
update public.services s set sort_order = r.new_order
from ranked r
where s.id = r.id and s.sort_order is distinct from r.new_order;

commit;

-- Check the result
select id, phone, whatsapp, email, address_ar, map_lat, map_lng from public.companies order by id;
select company_id, sort_order, title_ar from public.services order by company_id, sort_order;
