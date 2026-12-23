-- ============================================================================
-- Florería Flower Flower (@flowerflower.ec) — Datos iniciales (Seed)
-- Ejecutar en Supabase SQL Editor después de supabase/schema.sql
-- ============================================================================

-- 1. Categorías comerciales iniciales (11 secciones en 3 grupos de mega-menú)
insert into public.categorias
  (nombre, slug, prefijo_codigo, grupo_menu, badge, imagen_portada_url, activo, orden)
values
  -- Por Ocasión
  ('Cumpleaños', 'cumpleanos', 'CUM', 'ocasion', 'TOP', '/demo/cum-001.jpg', true, 1),
  ('Amor y Aniversarios', 'amor-y-aniversarios', 'AMR', 'ocasion', null, '/demo/amr-001.jpg', true, 2),
  ('Pésame / Fúnebre', 'pesame-funebre', 'PES', 'ocasion', null, '/demo/pes-001.jpg', true, 3),
  ('Para Él', 'para-el', 'PEL', 'ocasion', null, '/demo/pel-001.jpg', true, 4),

  -- Por Temporada
  ('Flores Amarillas', 'flores-amarillas', 'AMA', 'temporada', 'Popular', '/demo/ama-001.jpg', true, 5),
  ('San Valentín', 'san-valentin', 'SVL', 'temporada', null, '/demo/box-001.jpg', true, 6),
  ('Día de la Madre', 'dia-de-la-madre', 'MAD', 'temporada', null, '/demo/mad-001.jpg', true, 7),

  -- Por Estilo
  ('Bouquets', 'bouquets', 'BOQ', 'estilo', null, '/demo/boq-001.jpg', true, 8),
  ('Box Flowers', 'box-flowers', 'BOX', 'estilo', 'Nuevo', '/demo/box-001.jpg', true, 9),
  ('Arreglos Personalizados', 'arreglos-personalizados', 'PER', 'estilo', null, '/demo/per-001.jpg', true, 10),
  ('Decoración', 'decoracion', 'DEC', 'estilo', null, '/demo/dec-001.jpg', true, 11)
on conflict (slug) do update
set
  nombre = excluded.nombre,
  prefijo_codigo = excluded.prefijo_codigo,
  grupo_menu = excluded.grupo_menu,
  badge = excluded.badge,
  imagen_portada_url = coalesce(public.categorias.imagen_portada_url, excluded.imagen_portada_url),
  orden = excluded.orden;

-- 2. Configuración global del sitio (singleton id = 1)
insert into public.sitio_config (
  id,
  banner_superior_texto,
  hero_titulo,
  hero_subtitulo,
  hero_imagen_url,
  whatsapp_numero,
  instagram_handle,
  direccion_texto,
  mapa_url
)
values (
  1,
  'Distribuidor Floral en La Libertad · Retiro en local y entregas a domicilio',
  'Flores diseñadas para decirlo todo',
  'Catálogo curado de ramos frescos, box flowers y decoración editorial. Elige el código de tu arreglo favorito y coordina tu pedido directo por WhatsApp.',
  '/demo/hero-floral.jpg',
  '593981923212',
  'flowerflower.ec',
  'Av. Eleodoro Solórzano, frente a la UPSE, La Libertad, Ecuador',
  'https://www.google.com/maps/search/?api=1&query=Av.+Eleodoro+Solorzano+frente+a+la+UPSE+La+Libertad+Ecuador'
)
on conflict (id) do nothing;

-- 3. Ramos de ejemplo (10 arreglos iniciales con códigos únicos)
insert into public.productos (
  codigo,
  titulo,
  descripcion,
  categoria_id,
  tipo_flor,
  precio,
  precio_mediano,
  precio_grande,
  etiqueta,
  es_promo,
  en_galeria_editorial,
  estado,
  imagen_url,
  galeria_urls,
  instagram_url,
  orden
)
values
  (
    'CUM-001',
    'Ramo Primavera Carmesí',
    'Composición vibrante de rosas ecuatorianas en tono coral y rubor, ranúnculos frescos, claveles seleccionados y follaje de eucalipto envueltos en papel lino marfil con lazo de seda vino.',
    (select id from public.categorias where slug = 'cumpleanos'),
    'Rosas',
    18.00,
    25.00,
    36.00,
    'Top',
    true,
    true,
    'disponible',
    '/demo/cum-001.jpg',
    array['/demo/per-001.jpg'],
    'https://www.instagram.com/flowerflower.ec/',
    1
  ),
  (
    'CUM-002',
    'Bouquet Alba de Celebración',
    'Diseño fresco y luminoso con tulipanes crema, rosas de jardín durazno y eucalipto plateado, ideal para sorprender en cumpleaños con un toque delicado y moderno.',
    (select id from public.categorias where slug = 'cumpleanos'),
    'Tulipanes',
    22.00,
    30.00,
    42.00,
    'Nuevo',
    false,
    false,
    'disponible',
    '/demo/boq-001.jpg',
    '{}',
    'https://www.instagram.com/flowerflower.ec/',
    2
  ),
  (
    'AMR-001',
    'Suspiro Burdeos Clásico',
    'Rosas ecuatorianas aterciopeladas en rojo vino profundo de tallo largo, envueltas en papel mate marfil con cinta de raso burdeos. Un clásico romántico atemporal.',
    (select id from public.categorias where slug = 'amor-y-aniversarios'),
    'Rosas',
    24.00,
    34.00,
    48.00,
    'Destacado',
    false,
    true,
    'disponible',
    '/demo/amr-001.jpg',
    array['/demo/box-001.jpg'],
    'https://www.instagram.com/flowerflower.ec/',
    3
  ),
  (
    'BOX-001',
    'Velvet Box Carmesí',
    'Sombrerera cilíndrica de acabado gamuza burdeos repleta de rosas rojas frescas de exportación y delicados destellos de gypsophila. Lista para lucir sin florero.',
    (select id from public.categorias where slug = 'box-flowers'),
    'Rosas',
    28.00,
    38.00,
    52.00,
    'Promo',
    true,
    true,
    'disponible',
    '/demo/box-001.jpg',
    array['/demo/amr-001.jpg'],
    'https://www.instagram.com/flowerflower.ec/',
    4
  ),
  (
    'AMA-001',
    'Sol de La Libertad',
    'Ramo radiante de girasoles seleccionados, rosas amarillas ecuatorianas, solidago y manzanilla fresca en envoltura kraft crema con lazo ocre.',
    (select id from public.categorias where slug = 'flores-amarillas'),
    'Girasoles',
    16.00,
    24.00,
    32.00,
    'Promo',
    true,
    false,
    'disponible',
    '/demo/ama-001.jpg',
    '{}',
    'https://www.instagram.com/flowerflower.ec/',
    5
  ),
  (
    'BOQ-001',
    'Bouquet Jardín Francés',
    'Atado a mano de estilo orgánico con tulipanes blancos, rosas melocotón, astilbe rubor y eucalipto dólar. Ligero, elegante y fotogénico.',
    (select id from public.categorias where slug = 'bouquets'),
    'Tulipanes',
    26.00,
    35.00,
    null,
    'Top',
    false,
    true,
    'disponible',
    '/demo/boq-001.jpg',
    array['/demo/cum-001.jpg'],
    'https://www.instagram.com/flowerflower.ec/',
    6
  ),
  (
    'MAD-001',
    'Ternura en Orquídea y Rubor',
    'Arreglo en cerámica rubor con rosas rosadas y lavanda, vara de orquídea phalaenopsis blanca, gerberas suaves y follaje fino. Diseñado para homenajear a mamá.',
    (select id from public.categorias where slug = 'dia-de-la-madre'),
    'Orquídeas',
    35.00,
    45.00,
    null,
    'Promo',
    true,
    false,
    'disponible',
    '/demo/mad-001.jpg',
    '{}',
    'https://www.instagram.com/flowerflower.ec/',
    7
  ),
  (
    'PEL-001',
    'Escultura Botánica Nocturna',
    'Base de cerámica grafito con anturios blancos, calas burdeos y follaje arquitectónico de monstera y olivo. Sobrio, contemporáneo y diseñado especialmente para él.',
    (select id from public.categorias where slug = 'para-el'),
    'Mixtas',
    32.00,
    null,
    null,
    'Nuevo',
    false,
    false,
    'disponible',
    '/demo/pel-001.jpg',
    '{}',
    'https://www.instagram.com/flowerflower.ec/',
    8
  ),
  (
    'PES-001',
    'Serenidad Blanca',
    'Composición respetuosa en base cerámica marfil con lirios orientales blancos, rosas níveas, orquídeas y ramas de olivo. Transmite paz, luz y acompañamiento.',
    (select id from public.categorias where slug = 'pesame-funebre'),
    'Lirios',
    38.00,
    52.00,
    68.00,
    null,
    false,
    false,
    'disponible',
    '/demo/pes-001.jpg',
    '{}',
    null,
    9
  ),
  (
    'PER-001',
    'Diseño Editorial A Medida',
    'Ramo asimétrico de autor que combina rosas albaricoque, claveles borgoña, gerberas coral y acentos botánicos según la paleta que imagines.',
    (select id from public.categorias where slug = 'arreglos-personalizados'),
    'Gerberas',
    30.00,
    42.00,
    58.00,
    'Destacado',
    false,
    true,
    'disponible',
    '/demo/per-001.jpg',
    array['/demo/hero-floral.jpg'],
    'https://www.instagram.com/flowerflower.ec/',
    10
  ),
  (
    'DEC-001',
    'Instalación Floral & Mesa Editorial',
    'Diseño floral integral para bodas íntimas, cenas privadas y eventos en Santa Elena: centros orgánicos, arcos botánicos y ambientación con velas.',
    (select id from public.categorias where slug = 'decoracion'),
    'Mixtas',
    85.00,
    null,
    null,
    'Destacado',
    false,
    true,
    'disponible',
    '/demo/dec-001.jpg',
    array['/demo/hero-floral.jpg'],
    'https://www.instagram.com/flowerflower.ec/',
    11
  )
on conflict (codigo) do nothing;
