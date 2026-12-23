import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  FALLBACK_CATEGORIAS,
  FALLBACK_PRODUCTOS,
  FALLBACK_SITIO_CONFIG,
} from '../data/fallbackSeed';
import {
  extractStoragePathFromUrl,
  isSupabaseConfigured,
  STORAGE_BUCKET,
  supabase,
} from '../lib/supabase';
import type { Categoria, Producto, SitioConfig } from '../types/catalog';

export type ProductoInput = Omit<Producto, 'id' | 'created_at' | 'updated_at'>;
export type CategoriaInput = Omit<Categoria, 'id' | 'created_at'>;
export type SitioConfigUpdate = Partial<Omit<SitioConfig, 'id' | 'updated_at'>>;

interface CatalogContextValue {
  categorias: Categoria[];
  productos: Producto[];
  config: SitioConfig;
  loading: boolean;
  error: string | null;
  isDemoMode: boolean;
  refreshAll: () => Promise<void>;
  uploadImageFile: (file: File, folder: 'productos' | 'categorias' | 'sitio') => Promise<string>;
  deleteStorageUrls: (urls: (string | null | undefined)[]) => Promise<void>;
  createProducto: (input: ProductoInput) => Promise<Producto>;
  updateProducto: (id: string, input: Partial<ProductoInput>) => Promise<Producto>;
  deleteProducto: (producto: Producto) => Promise<void>;
  createCategoria: (input: CategoriaInput) => Promise<Categoria>;
  updateCategoria: (id: string, input: Partial<CategoriaInput>) => Promise<Categoria>;
  deleteCategoria: (categoria: Categoria) => Promise<void>;
  updateSitioConfig: (input: SitioConfigUpdate) => Promise<SitioConfig>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo local.'));
    reader.readAsDataURL(file);
  });
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [categorias, setCategorias] = useState<Categoria[]>(FALLBACK_CATEGORIAS);
  const [productos, setProductos] = useState<Producto[]>(FALLBACK_PRODUCTOS);
  const [config, setConfig] = useState<SitioConfig>(FALLBACK_SITIO_CONFIG);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(!isSupabaseConfigured);

  const refreshAll = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) {
      setIsDemoMode(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [catRes, prodRes, cfgRes] = await Promise.all([
        supabase.from('categorias').select('*').order('orden', { ascending: true }),
        supabase
          .from('productos')
          .select('*')
          .order('orden', { ascending: true })
          .order('created_at', { ascending: false }),
        supabase.from('sitio_config').select('*').eq('id', 1).maybeSingle(),
      ]);

      if (catRes.error) throw catRes.error;
      if (prodRes.error) throw prodRes.error;
      if (cfgRes.error) throw cfgRes.error;

      setCategorias((catRes.data as Categoria[]) ?? []);
      setProductos(
        ((prodRes.data as Producto[]) ?? []).map((p) => ({
          ...p,
          precio: Number(p.precio),
          precio_mediano: p.precio_mediano !== null ? Number(p.precio_mediano) : null,
          precio_grande: p.precio_grande !== null ? Number(p.precio_grande) : null,
          galeria_urls: Array.isArray(p.galeria_urls) ? p.galeria_urls : [],
        }))
      );
      if (cfgRes.data) {
        setConfig(cfgRes.data as SitioConfig);
      }
      setIsDemoMode(false);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'No se pudo conectar con Supabase.';
      setError(msg);
      // Graceful fallback so storefront stays functional if tables are not seeded yet
      setCategorias((prev) => (prev.length > 0 ? prev : FALLBACK_CATEGORIAS));
      setProductos((prev) => (prev.length > 0 ? prev : FALLBACK_PRODUCTOS));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const uploadImageFile = useCallback(
    async (file: File, folder: 'productos' | 'categorias' | 'sitio'): Promise<string> => {
      if (!supabase || isDemoMode) {
        return fileToDataUrl(file);
      }
      const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${cleanName}`;
      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, {
          contentType: file.type || 'image/webp',
          cacheControl: '31536000',
          upsert: false,
        });
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
      return data.publicUrl;
    },
    [isDemoMode]
  );

  const deleteStorageUrls = useCallback(
    async (urls: (string | null | undefined)[]) => {
      if (!supabase || isDemoMode) return;
      const paths = urls
        .map((url) => extractStoragePathFromUrl(url))
        .filter((p): p is string => Boolean(p));
      if (paths.length === 0) return;
      await supabase.storage.from(STORAGE_BUCKET).remove(paths);
    },
    [isDemoMode]
  );

  const createProducto = useCallback(
    async (input: ProductoInput): Promise<Producto> => {
      if (!supabase || isDemoMode) {
        const created: Producto = {
          ...input,
          id: `demo-prod-${Date.now()}`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setProductos((prev) => [created, ...prev]);
        return created;
      }

      const { data, error: insertError } = await supabase
        .from('productos')
        .insert(input)
        .select('*')
        .single();
      if (insertError) throw insertError;

      const created: Producto = {
        ...(data as Producto),
        precio: Number(data.precio),
        precio_mediano: data.precio_mediano !== null ? Number(data.precio_mediano) : null,
        precio_grande: data.precio_grande !== null ? Number(data.precio_grande) : null,
        galeria_urls: Array.isArray(data.galeria_urls) ? data.galeria_urls : [],
      };
      setProductos((prev) => [created, ...prev]);
      return created;
    },
    [isDemoMode]
  );

  const updateProducto = useCallback(
    async (id: string, input: Partial<ProductoInput>): Promise<Producto> => {
      if (!supabase || isDemoMode) {
        let updatedItem: Producto | null = null;
        setProductos((prev) =>
          prev.map((item) => {
            if (item.id !== id) return item;
            updatedItem = {
              ...item,
              ...input,
              updated_at: new Date().toISOString(),
            };
            return updatedItem;
          })
        );
        if (!updatedItem) throw new Error('Producto no encontrado.');
        return updatedItem;
      }

      const { data, error: updateError } = await supabase
        .from('productos')
        .update(input)
        .eq('id', id)
        .select('*')
        .single();
      if (updateError) throw updateError;

      const updated: Producto = {
        ...(data as Producto),
        precio: Number(data.precio),
        precio_mediano: data.precio_mediano !== null ? Number(data.precio_mediano) : null,
        precio_grande: data.precio_grande !== null ? Number(data.precio_grande) : null,
        galeria_urls: Array.isArray(data.galeria_urls) ? data.galeria_urls : [],
      };
      setProductos((prev) => prev.map((item) => (item.id === id ? updated : item)));
      return updated;
    },
    [isDemoMode]
  );

  const deleteProducto = useCallback(
    async (producto: Producto) => {
      if (!supabase || isDemoMode) {
        setProductos((prev) => prev.filter((item) => item.id !== producto.id));
        return;
      }

      const { error: deleteError } = await supabase
        .from('productos')
        .delete()
        .eq('id', producto.id);
      if (deleteError) throw deleteError;

      // Remove old photos from Storage bucket after row deletion
      await deleteStorageUrls([producto.imagen_url, ...(producto.galeria_urls ?? [])]);
      setProductos((prev) => prev.filter((item) => item.id !== producto.id));
    },
    [deleteStorageUrls, isDemoMode]
  );

  const createCategoria = useCallback(
    async (input: CategoriaInput): Promise<Categoria> => {
      if (!supabase || isDemoMode) {
        const created: Categoria = {
          ...input,
          id: `demo-cat-${Date.now()}`,
          created_at: new Date().toISOString(),
        };
        setCategorias((prev) => [...prev, created].sort((a, b) => a.orden - b.orden));
        return created;
      }

      const { data, error: insertError } = await supabase
        .from('categorias')
        .insert(input)
        .select('*')
        .single();
      if (insertError) throw insertError;

      const created = data as Categoria;
      setCategorias((prev) => [...prev, created].sort((a, b) => a.orden - b.orden));
      return created;
    },
    [isDemoMode]
  );

  const updateCategoria = useCallback(
    async (id: string, input: Partial<CategoriaInput>): Promise<Categoria> => {
      if (!supabase || isDemoMode) {
        let updatedItem: Categoria | null = null;
        setCategorias((prev) =>
          prev
            .map((item) => {
              if (item.id !== id) return item;
              updatedItem = { ...item, ...input };
              return updatedItem;
            })
            .sort((a, b) => a.orden - b.orden)
        );
        if (!updatedItem) throw new Error('Categoría no encontrada.');
        return updatedItem;
      }

      const { data, error: updateError } = await supabase
        .from('categorias')
        .update(input)
        .eq('id', id)
        .select('*')
        .single();
      if (updateError) throw updateError;

      const updated = data as Categoria;
      setCategorias((prev) =>
        prev
          .map((item) => (item.id === id ? updated : item))
          .sort((a, b) => a.orden - b.orden)
      );
      return updated;
    },
    [isDemoMode]
  );

  const deleteCategoria = useCallback(
    async (categoria: Categoria) => {
      if (!supabase || isDemoMode) {
        setCategorias((prev) => prev.filter((c) => c.id !== categoria.id));
        return;
      }

      const { error: deleteError } = await supabase
        .from('categorias')
        .delete()
        .eq('id', categoria.id);
      if (deleteError) throw deleteError;

      await deleteStorageUrls([categoria.imagen_portada_url]);
      setCategorias((prev) => prev.filter((c) => c.id !== categoria.id));
    },
    [deleteStorageUrls, isDemoMode]
  );

  const updateSitioConfig = useCallback(
    async (input: SitioConfigUpdate): Promise<SitioConfig> => {
      if (!supabase || isDemoMode) {
        const updated: SitioConfig = {
          ...config,
          ...input,
          id: 1,
          updated_at: new Date().toISOString(),
        };
        setConfig(updated);
        return updated;
      }

      const payload = { ...config, ...input, id: 1 };
      const { data, error: upsertError } = await supabase
        .from('sitio_config')
        .upsert(payload, { onConflict: 'id' })
        .select('*')
        .single();
      if (upsertError) throw upsertError;

      const updated = data as SitioConfig;
      setConfig(updated);
      return updated;
    },
    [config, isDemoMode]
  );

  const value = useMemo<CatalogContextValue>(
    () => ({
      categorias,
      productos,
      config,
      loading,
      error,
      isDemoMode,
      refreshAll,
      uploadImageFile,
      deleteStorageUrls,
      createProducto,
      updateProducto,
      deleteProducto,
      createCategoria,
      updateCategoria,
      deleteCategoria,
      updateSitioConfig,
    }),
    [
      categorias,
      productos,
      config,
      loading,
      error,
      isDemoMode,
      refreshAll,
      uploadImageFile,
      deleteStorageUrls,
      createProducto,
      updateProducto,
      deleteProducto,
      createCategoria,
      updateCategoria,
      deleteCategoria,
      updateSitioConfig,
    ]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog debe usarse dentro de CatalogProvider');
  }
  return ctx;
}
