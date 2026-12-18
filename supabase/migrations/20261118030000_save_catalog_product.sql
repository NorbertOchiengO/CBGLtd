create or replace function public.cbg_save_catalog_product(
  p_product_id uuid,
  p_name text,
  p_slug text,
  p_short_description text,
  p_description text,
  p_images text[],
  p_specifications jsonb,
  p_availability_status text,
  p_is_featured boolean,
  p_is_published boolean,
  p_category_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_product_id uuid;
begin
  if not public.is_catalog_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if p_product_id is null then
    insert into public.products (
      name, slug, short_description, description, images, specifications,
      availability_status, is_featured, is_published
    ) values (
      p_name, p_slug, p_short_description, p_description, p_images, p_specifications,
      p_availability_status, p_is_featured, p_is_published
    ) returning id into saved_product_id;
  else
    update public.products
    set
      name = p_name,
      slug = p_slug,
      short_description = p_short_description,
      description = p_description,
      images = p_images,
      specifications = p_specifications,
      availability_status = p_availability_status,
      is_featured = p_is_featured,
      is_published = p_is_published
    where id = p_product_id
    returning id into saved_product_id;

    if saved_product_id is null then
      raise exception 'Product not found' using errcode = 'P0002';
    end if;
  end if;

  delete from public.product_categories
  where product_id = saved_product_id;

  insert into public.product_categories (product_id, category_id)
  select saved_product_id, category_id
  from (
    select distinct category.category_id
    from pg_catalog.unnest(coalesce(p_category_ids, array[]::uuid[])) as category(category_id)
  ) as selected_categories;

  return saved_product_id;
end;
$$;

revoke all on function public.cbg_save_catalog_product(uuid, text, text, text, text, text[], jsonb, text, boolean, boolean, uuid[]) from public, anon;
grant execute on function public.cbg_save_catalog_product(uuid, text, text, text, text, text[], jsonb, text, boolean, boolean, uuid[]) to authenticated;
