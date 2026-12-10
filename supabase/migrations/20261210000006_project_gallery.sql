-- Projects: photo gallery. images[1] is the cover; image_path is kept in sync with it.
alter table public.projects
  add column if not exists images text[] not null default '{}';

update public.projects
  set images = array[image_path]
  where image_path is not null and cardinality(images) = 0;
