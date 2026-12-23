export type GrupoMenu = 'ocasion' | 'temporada' | 'estilo';

export type EstadoProducto = 'disponible' | 'agotado';

export type EtiquetaProducto = 'Promo' | 'Top' | 'Nuevo' | 'Destacado' | '';

export type TipoFlor =
  | 'Rosas'
  | 'Girasoles'
  | 'Tulipanes'
  | 'Lirios'
  | 'Gerberas'
  | 'Orquídeas'
  | 'Mixtas';

export const TIPOS_FLOR: readonly TipoFlor[] = [
  'Rosas',
  'Girasoles',
  'Tulipanes',
  'Lirios',
  'Gerberas',
  'Orquídeas',
  'Mixtas',
] as const;

export const ETIQUETAS_PRODUCTO: readonly EtiquetaProducto[] = [
  '',
  'Promo',
  'Top',
  'Nuevo',
  'Destacado',
] as const;

export const GRUPOS_MENU_META: Record<
  GrupoMenu,
  { label: string; subtitle: string }
> = {
  ocasion: {
    label: 'Por Ocasión',
    subtitle: 'Momentos que merecen quedarse en la memoria',
  },
  temporada: {
    label: 'Por Temporada',
    subtitle: 'Fechas especiales y tendencias del momento',
  },
  estilo: {
    label: 'Por Estilo',
    subtitle: 'Siluetas editoriales y formatos exclusivos',
  },
};

export interface Categoria {
  id: string;
  nombre: string;
  slug: string;
  prefijo_codigo: string;
  grupo_menu: GrupoMenu;
  badge: string | null;
  imagen_portada_url: string | null;
  activo: boolean;
  orden: number;
  created_at?: string;
}

export interface Producto {
  id: string;
  codigo: string;
  titulo: string;
  descripcion: string | null;
  categoria_id: string | null;
  tipo_flor: string;
  precio: number;
  precio_mediano: number | null;
  precio_grande: number | null;
  etiqueta: string | null;
  es_promo: boolean;
  en_galeria_editorial: boolean;
  estado: EstadoProducto;
  imagen_url: string | null;
  galeria_urls: string[];
  instagram_url: string | null;
  orden: number;
  created_at?: string;
  updated_at?: string;
}

export interface SitioConfig {
  id: number;
  banner_superior_texto: string;
  hero_titulo: string;
  hero_subtitulo: string;
  hero_imagen_url: string;
  whatsapp_numero: string;
  instagram_handle: string;
  direccion_texto: string;
  mapa_url: string;
  updated_at?: string;
}

export type TamanoClave = 'P' | 'M' | 'G';

export interface OpcionTamano {
  clave: TamanoClave;
  nombre: string;
  precio: number;
}

export const CATEGORIAS_EXTRAS_SUGERIDAS: readonly string[] = [
  'Chocolates',
  'Globos',
  'Peluches',
  'Detalles Florales',
  'Vinos',
  'Tarjetas',
] as const;

export interface Extra {
  id: string;
  nombre: string;
  categoria: string;
  precio: number;
  unidad: string;
  descripcion: string | null;
  imagen_url: string | null;
  activo: boolean;
  orden: number;
  created_at?: string;
}

export interface ExtraSeleccionado {
  extra: Extra;
  cantidad: number;
}
