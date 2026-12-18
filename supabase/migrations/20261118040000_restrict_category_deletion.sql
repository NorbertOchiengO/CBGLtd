alter table public.product_categories
  drop constraint if exists product_categories_category_id_fkey;

alter table public.product_categories
  add constraint product_categories_category_id_fkey
  foreign key (category_id)
  references public.categories(id)
  on delete restrict;
