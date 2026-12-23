-- ============================================================================
-- Florería Flower Flower (@flowerflower.ec) — Esquema PostgreSQL, RLS y Storage
-- Ejecutar en Supabase SQL Editor antes de supabase/seed.sql
--
-- IMPORTANTE DE SEGURIDAD (Supabase Auth):
-- 1. Crea tu usuario administrador manualmente en:
--    Authentication -> Users -> Add user -> Create new user (correo + contraseña).
-- 2. DESACTIVA el registro público en:
--    Authentication -> Providers -> Email / User Signups ->
--    desmarcar "Allow new users to sign up".
--    Así SOLO el usuario administrador creado manualmente podrá iniciar sesión
--    y modificar el catálogo o subir imágenes.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Tabla: categorias
-- ----------------------------------------------------------------------------
create table if not exists public.categorias (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  slug text unique not null,
  prefijo_codigo text unique not null,
  grupo_menu text not null check (grupo_menu in ('ocasion', 'temporada', 'estilo')),
  badge text,
  imagen_portada_url text,
  activo boolean not null default true,
  orden int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_categorias_activo_orden
  on public.categorias (activo, orden);

-- ----------------------------------------------------------------------------
-- 2. Tabla: productos
-- ----------------------------------------------------------------------------
create table if not exists public.productos (
  id uuid primary key default gen_random_uuid(),
  codigo text unique not null,
  titulo text not null,
  descripcion text,
  categoria_id uuid references public.categorias (id) on delete set null,
  tipo_flor text not null default 'Rosas',
  precio numeric(10, 2) not null check (precio >= 0),
  precio_mediano numeric(10, 2) check (precio_mediano is null or precio_mediano >= 0),
  precio_grande numeric(10, 2) check (precio_grande is null or precio_grande >= 0),
  etiqueta text,
  es_promo boolean not null default false,
  en_galeria_editorial boolean not null default false,
  estado text not null default 'disponible' check (estado in ('disponible', 'agotado')),
  imagen_url text,
  galeria_urls text[] not null default '{}',
  instagram_url text,
  orden int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_productos_categoria_id
  on public.productos (categoria_id);

create index if not exists idx_productos_codigo
  on public.productos (codigo);

create index if not exists idx_productos_es_promo
  on public.productos (es_promo) where es_promo = true;

create index if not exists idx_productos_en_galeria
  on public.productos (en_galeria_editorial) where en_galeria_editorial = true;

-- ----------------------------------------------------------------------------
-- 3. Tabla: sitio_config (singleton id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.sitio_config (
  id int primary key default 1 check (id = 1),
  banner_superior_texto text,
  hero_titulo text,
  hero_subtitulo text,
  hero_imagen_url text,
  whatsapp_numero text not null default '593981923212',
  instagram_handle text not null default 'flowerflower.ec',
  direccion_texto text,
  mapa_url text,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. Trigger automático de updated_at
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_productos_updated_at on public.productos;
create trigger trg_productos_updated_at
  before update on public.productos
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_sitio_config_updated_at on public.sitio_config;
create trigger trg_sitio_config_updated_at
  before update on public.sitio_config
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Row Level Security (RLS)
-- ----------------------------------------------------------------------------
alter table public.categorias enable row level security;
alter table public.productos enable row level security;
alter table public.sitio_config enable row level security;

-- Políticas para categorias
-- anon: solo categorías activas; authenticated: todas (incluyendo ocultas en /admin)
drop policy if exists "categorias_select_anon" on public.categorias;
create policy "categorias_select_anon"
  on public.categorias
  for select
  to anon
  using (activo = true);

drop policy if exists "categorias_select_authenticated" on public.categorias;
create policy "categorias_select_authenticated"
  on public.categorias
  for select
  to authenticated
  using (true);

drop policy if exists "categorias_insert_admin" on public.categorias;
create policy "categorias_insert_admin"
  on public.categorias
  for insert
  to authenticated
  with check (auth.role() = 'authenticated');

drop policy if exists "categorias_update_admin" on public.categorias;
create policy "categorias_update_admin"
  on public.categorias
  for update
  to authenticated
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "categorias_delete_admin" on public.categorias;
create policy "categorias_delete_admin"
  on public.categorias
  for delete
  to authenticated
  using (auth.role() = 'authenticated');

-- Políticas para productos
drop policy if exists "productos_select_public" on public.productos;
create policy "productos_select_public"
  on public.productos
  for select
  to anon, authenticated
  using (true);

drop policy if exists "productos_insert_admin" on public.productos;
create policy "productos_insert_admin"
  on public.productos
  for insert
  to authenticated
  with check (auth.role() = 'authenticated');

drop policy if exists "productos_update_admin" on public.productos;
create policy "productos_update_admin"
  on public.productos
  for update
  to authenticated
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "productos_delete_admin" on public.productos;
create policy "productos_delete_admin"
  on public.productos
  for delete
  to authenticated
  using (auth.role() = 'authenticated');

-- Políticas para sitio_config
drop policy if exists "sitio_config_select_public" on public.sitio_config;
create policy "sitio_config_select_public"
  on public.sitio_config
  for select
  to anon, authenticated
  using (true);

drop policy if exists "sitio_config_insert_admin" on public.sitio_config;
create policy "sitio_config_insert_admin"
  on public.sitio_config
  for insert
  to authenticated
  with check (auth.role() = 'authenticated');

drop policy if exists "sitio_config_update_admin" on public.sitio_config;
create policy "sitio_config_update_admin"
  on public.sitio_config
  for update
  to authenticated
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "sitio_config_delete_admin" on public.sitio_config;
create policy "sitio_config_delete_admin"
  on public.sitio_config
  for delete
  to authenticated
  using (auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- 6. Storage: bucket público de lectura 'catalogo-imagenes'
--    Escritura, actualización y borrado exclusivos para authenticated
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalogo-imagenes',
  'catalogo-imagenes',
  true,
  5242880,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "catalogo_imagenes_public_read" on storage.objects;
create policy "catalogo_imagenes_public_read"
  on storage.objects
  for select
  to public
  using (bucket_id = 'catalogo-imagenes');

drop policy if exists "catalogo_imagenes_auth_insert" on storage.objects;
create policy "catalogo_imagenes_auth_insert"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'catalogo-imagenes' and auth.role() = 'authenticated');

drop policy if exists "catalogo_imagenes_auth_update" on storage.objects;
create policy "catalogo_imagenes_auth_update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'catalogo-imagenes' and auth.role() = 'authenticated')
  with check (bucket_id = 'catalogo-imagenes' and auth.role() = 'authenticated');

drop policy if exists "catalogo_imagenes_auth_delete" on storage.objects;
create policy "catalogo_imagenes_auth_delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'catalogo-imagenes' and auth.role() = 'authenticated');
