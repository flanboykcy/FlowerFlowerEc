interface VercelRequest {
  query: Record<string, string | string[] | undefined>;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  send: (body: string) => VercelResponse;
  setHeader: (name: string, value: string | string[]) => VercelResponse;
}

function getEnv(key: string): string {
  const proc = (
    globalThis as unknown as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process;
  return (proc?.env?.[key] ?? '').trim();
}

interface BouquetPreviewRecord {
  codigo: string;
  titulo: string;
  descripcion: string | null;
  precio: number;
  precio_mediano: number | null;
  precio_grande: number | null;
  imagen_url: string | null;
  categoria_nombre?: string | null;
}

const FALLBACK_BOUQUETS: Record<string, BouquetPreviewRecord> = {
  'CUM-001': {
    codigo: 'CUM-001',
    titulo: 'Ramo Primavera Carmesí',
    descripcion:
      'Rosas ecuatorianas en tono coral y rubor, ranúnculos frescos, claveles seleccionados y follaje de eucalipto.',
    precio: 18,
    precio_mediano: 25,
    precio_grande: 36,
    imagen_url: '/demo/cum-001.jpg',
    categoria_nombre: 'Cumpleaños',
  },
  'CUM-002': {
    codigo: 'CUM-002',
    titulo: 'Alba de Celebración',
    descripcion:
      'Bouquet luminoso de tulipanes blancos, rosas melocotón y eucalipto plateado pensado para celebrar cumpleaños.',
    precio: 22,
    precio_mediano: 30,
    precio_grande: 42,
    imagen_url: '/demo/boq-001.jpg',
    categoria_nombre: 'Cumpleaños',
  },
  'AMR-001': {
    codigo: 'AMR-001',
    titulo: 'Suspiro Burdeos Clásico',
    descripcion:
      'Rosas ecuatorianas aterciopeladas en rojo vino profundo envueltas en papel mate marfil con cinta burdeos.',
    precio: 24,
    precio_mediano: 34,
    precio_grande: 48,
    imagen_url: '/demo/amr-001.jpg',
    categoria_nombre: 'Amor y Aniversarios',
  },
  'BOX-001': {
    codigo: 'BOX-001',
    titulo: 'Velvet Box Carmesí',
    descripcion:
      'Sombrerera cilíndrica de gamuza burdeos repleta de rosas rojas frescas de exportación y gypsophila.',
    precio: 28,
    precio_mediano: 38,
    precio_grande: 52,
    imagen_url: '/demo/box-001.jpg',
    categoria_nombre: 'Box Flowers',
  },
  'AMA-001': {
    codigo: 'AMA-001',
    titulo: 'Sol de La Libertad',
    descripcion:
      'Ramo radiante de girasoles seleccionados, rosas amarillas ecuatorianas, solidago y manzanilla fresca.',
    precio: 16,
    precio_mediano: 24,
    precio_grande: 32,
    imagen_url: '/demo/ama-001.jpg',
    categoria_nombre: 'Flores Amarillas',
  },
  'BOQ-001': {
    codigo: 'BOQ-001',
    titulo: 'Bouquet Jardín Francés',
    descripcion:
      'Atado a mano de estilo orgánico con tulipanes blancos, rosas melocotón, astilbe rubor y eucalipto dólar.',
    precio: 26,
    precio_mediano: 35,
    precio_grande: null,
    imagen_url: '/demo/boq-001.jpg',
    categoria_nombre: 'Bouquets',
  },
  'MAD-001': {
    codigo: 'MAD-001',
    titulo: 'Ternura en Orquídea y Rubor',
    descripcion:
      'Arreglo en cerámica rubor con rosas rosadas y lavanda, vara de orquídea phalaenopsis blanca y gerberas suaves.',
    precio: 35,
    precio_mediano: 45,
    precio_grande: null,
    imagen_url: '/demo/mad-001.jpg',
    categoria_nombre: 'Día de la Madre',
  },
  'PEL-001': {
    codigo: 'PEL-001',
    titulo: 'Escultura Botánica Nocturna',
    descripcion:
      'Base de cerámica grafito con anturios blancos, calas burdeos y follaje arquitectónico de monstera y olivo.',
    precio: 32,
    precio_mediano: null,
    precio_grande: null,
    imagen_url: '/demo/pel-001.jpg',
    categoria_nombre: 'Para Él',
  },
  'PES-001': {
    codigo: 'PES-001',
    titulo: 'Serenidad Blanca',
    descripcion:
      'Composición respetuosa en base cerámica marfil con lirios orientales blancos, rosas níveas y orquídeas.',
    precio: 38,
    precio_mediano: 52,
    precio_grande: 68,
    imagen_url: '/demo/pes-001.jpg',
    categoria_nombre: 'Pésame / Fúnebre',
  },
  'PER-001': {
    codigo: 'PER-001',
    titulo: 'Diseño Editorial A Medida',
    descripcion:
      'Ramo asimétrico de autor con rosas albaricoque, claveles borgoña, gerberas coral y acentos botánicos.',
    precio: 30,
    precio_mediano: 42,
    precio_grande: 58,
    imagen_url: '/demo/per-001.jpg',
    categoria_nombre: 'Arreglos Personalizados',
  },
  'DEC-001': {
    codigo: 'DEC-001',
    titulo: 'Instalación Floral & Mesa Editorial',
    descripcion:
      'Diseño floral integral para bodas íntimas, cenas privadas y eventos en Santa Elena.',
    precio: 85,
    precio_mediano: null,
    precio_grande: null,
    imagen_url: '/demo/dec-001.jpg',
    categoria_nombre: 'Decoración',
  },
  'SVL-001': {
    codigo: 'SVL-001',
    titulo: 'Pasión en Terciopelo Vino',
    descripcion:
      'Edición especial de San Valentín: caja rígida en burdeos profundo con 24 rosas ecuatorianas premium.',
    precio: 36,
    precio_mediano: 48,
    precio_grande: 64,
    imagen_url: '/demo/box-001.jpg',
    categoria_nombre: 'San Valentín',
  },
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPriceRange(record: BouquetPreviewRecord): string {
  const prices = [
    Number(record.precio),
    record.precio_mediano !== null && record.precio_mediano !== undefined
      ? Number(record.precio_mediano)
      : null,
    record.precio_grande !== null && record.precio_grande !== undefined
      ? Number(record.precio_grande)
      : null,
  ].filter((n): n is number => n !== null && !Number.isNaN(n));

  if (prices.length === 0) return '';
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max
    ? `$${min.toFixed(2)}`
    : `$${min.toFixed(2)} – $${max.toFixed(2)}`;
}

function getOriginFromRequest(req: VercelRequest): string {
  const protoHeader = req.headers['x-forwarded-proto'];
  const hostHeader = req.headers['x-forwarded-host'] ?? req.headers.host;
  const proto = Array.isArray(protoHeader)
    ? protoHeader[0]
    : protoHeader || 'https';
  const host = Array.isArray(hostHeader)
    ? hostHeader[0]
    : hostHeader || 'flowerflower.ec';
  return `${proto}://${host}`;
}

function toAbsoluteImageUrl(
  rawUrl: string | null | undefined,
  origin: string
): string {
  const fallback = `${origin}/demo/hero-floral.jpg`;
  if (!rawUrl || rawUrl.startsWith('data:')) return fallback;
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  const cleanPath = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
  return `${origin}${cleanPath}`;
}

async function fetchProductFromSupabase(
  codigo: string
): Promise<BouquetPreviewRecord | null> {
  const supabaseUrl = getEnv('SUPABASE_URL') || getEnv('VITE_SUPABASE_URL');
  const supabaseAnonKey =
    getEnv('SUPABASE_ANON_KEY') || getEnv('VITE_SUPABASE_ANON_KEY');

  if (
    !supabaseUrl ||
    !supabaseAnonKey ||
    !supabaseUrl.startsWith('http') ||
    supabaseUrl.includes('tu-proyecto.supabase.co')
  ) {
    return null;
  }

  try {
    const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/productos?codigo=ilike.${encodeURIComponent(
      codigo
    )}&select=codigo,titulo,descripcion,precio,precio_mediano,precio_grande,imagen_url,categorias(nombre)&limit=1`;

    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) return null;
    const rows = (await response.json()) as Array<{
      codigo: string;
      titulo: string;
      descripcion: string | null;
      precio: number;
      precio_mediano: number | null;
      precio_grande: number | null;
      imagen_url: string | null;
      categorias?: { nombre?: string | null } | Array<{ nombre?: string | null }> | null;
    }>;

    const row = rows[0];
    if (!row) return null;

    const catObj = Array.isArray(row.categorias)
      ? row.categorias[0]
      : row.categorias;

    return {
      codigo: row.codigo,
      titulo: row.titulo,
      descripcion: row.descripcion,
      precio: Number(row.precio),
      precio_mediano:
        row.precio_mediano !== null ? Number(row.precio_mediano) : null,
      precio_grande:
        row.precio_grande !== null ? Number(row.precio_grande) : null,
      imagen_url: row.imagen_url,
      categoria_nombre: catObj?.nombre ?? null,
    };
  } catch {
    return null;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const rawParam = req.query.codigo;
  const rawCodigo = Array.isArray(rawParam) ? rawParam[0] : rawParam || '';
  const cleanCodigo = rawCodigo.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');

  const origin = getOriginFromRequest(req);
  const product =
    (cleanCodigo ? await fetchProductFromSupabase(cleanCodigo) : null) ??
    (cleanCodigo ? FALLBACK_BOUQUETS[cleanCodigo] ?? null : null);

  const ogTitle = product
    ? `${product.codigo} · ${product.titulo} — Florería Flower Flower`
    : 'Catálogo Visual Online — Florería Flower Flower';

  const priceRange = product ? formatPriceRange(product) : '';
  const summaryParts = [
    product?.categoria_nombre || null,
    priceRange || null,
    product?.descripcion ||
      'Catálogo curado de ramos frescos, box flowers y decoración floral en La Libertad, Ecuador.',
  ].filter(Boolean);
  const ogDescription = summaryParts.join(' · ').slice(0, 220);

  const ogImage = toAbsoluteImageUrl(product?.imagen_url, origin);
  const canonicalUrl = cleanCodigo
    ? `${origin}/ramo/${encodeURIComponent(cleanCodigo)}`
    : origin;
  const redirectTarget = cleanCodigo
    ? `/?ramo=${encodeURIComponent(cleanCodigo)}`
    : '/';

  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(ogTitle)}</title>
    <meta name="description" content="${escapeHtml(ogDescription)}" />
    <meta property="og:type" content="product" />
    <meta property="og:site_name" content="Florería Flower Flower" />
    <meta property="og:title" content="${escapeHtml(ogTitle)}" />
    <meta property="og:description" content="${escapeHtml(ogDescription)}" />
    <meta property="og:image" content="${escapeHtml(ogImage)}" />
    <meta property="og:image:secure_url" content="${escapeHtml(ogImage)}" />
    <meta property="og:image:width" content="800" />
    <meta property="og:image:height" content="1000" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(ogTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(ogDescription)}" />
    <meta name="twitter:image" content="${escapeHtml(ogImage)}" />
    <meta http-equiv="refresh" content="0;url=${escapeHtml(redirectTarget)}" />
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #4A0910;
        color: #FFF8F3;
        font-family: system-ui, -apple-system, sans-serif;
        padding: 24px;
        text-align: center;
      }
      .card {
        max-width: 360px;
        background: #FFF8F3;
        color: #2B1416;
        border-radius: 24px;
        padding: 20px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
      }
      img {
        width: 100%;
        aspect-ratio: 4/5;
        object-fit: cover;
        border-radius: 16px;
        margin-bottom: 14px;
      }
      a {
        display: inline-block;
        margin-top: 12px;
        padding: 12px 20px;
        border-radius: 999px;
        background: #7A0F18;
        color: #FFF8F3;
        text-decoration: none;
        font-weight: 600;
        font-size: 14px;
      }
    </style>
    <script>
      window.location.replace(${JSON.stringify(redirectTarget)});
    </script>
  </head>
  <body>
    <main class="card">
      <img src="${escapeHtml(ogImage)}" alt="${escapeHtml(ogTitle)}" />
      <h1 style="margin: 0 0 6px; font-size: 20px;">${escapeHtml(
        product ? product.titulo : 'Florería Flower Flower'
      )}</h1>
      <p style="margin: 0; font-size: 13px; color: #6E4F52;">${escapeHtml(
        ogDescription
      )}</p>
      <a href="${escapeHtml(redirectTarget)}">Abrir ramo en el catálogo</a>
    </main>
  </body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=300, stale-while-revalidate=86400'
  );
  return res.status(200).send(html);
}
