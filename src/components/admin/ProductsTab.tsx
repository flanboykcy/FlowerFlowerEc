import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  ImagePlus,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import {
  ETIQUETAS_PRODUCTO,
  TIPOS_FLOR,
  type Categoria,
  type EstadoProducto,
  type Producto,
} from '../../types/catalog';
import {
  GENEROS_DESAYUNO,
  getProductSubLabel,
  isDesayunosCategory,
  normalizeDesayunoGenero,
} from '../../utils/desayunos';
import { formatBytes, formatProductPriceRange } from '../../utils/format';
import {
  compressImageToWebp,
  type CompressedImageResult,
} from '../../utils/imageCompressor';
import {
  generateNextSkuCode,
  isSkuCodeDuplicate,
  normalizeSkuCode,
} from '../../utils/sku';
import { WebpImageUploader } from './WebpImageUploader';

interface PendingGalleryItem {
  id: string;
  result: CompressedImageResult;
}

interface ProductFormState {
  categoria_id: string;
  codigo: string;
  titulo: string;
  descripcion: string;
  tipo_flor: string;
  precio: string;
  precio_mediano: string;
  precio_grande: string;
  etiqueta: string;
  es_promo: boolean;
  en_galeria_editorial: boolean;
  estado: EstadoProducto;
  instagram_url: string;
  orden: string;
}

export function ProductsTab() {
  const {
    categorias,
    productos,
    uploadImageFile,
    deleteStorageUrls,
    createProducto,
    updateProducto,
    deleteProducto,
  } = useCatalog();

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<string>('all');
  const [filterSubType, setFilterSubType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);
  const [form, setForm] = useState<ProductFormState>({
    categoria_id: '',
    codigo: '',
    titulo: '',
    descripcion: '',
    tipo_flor: 'Rosas',
    precio: '',
    precio_mediano: '',
    precio_grande: '',
    etiqueta: '',
    es_promo: false,
    en_galeria_editorial: false,
    estado: 'disponible',
    instagram_url: '',
    orden: '0',
  });

  const [currentMainUrl, setCurrentMainUrl] = useState<string | null>(null);
  const [pendingMainImage, setPendingMainImage] =
    useState<CompressedImageResult | null>(null);

  const [existingGalleryUrls, setExistingGalleryUrls] = useState<string[]>([]);
  const [pendingGallery, setPendingGallery] = useState<PendingGalleryItem[]>([]);
  const [compressingGallery, setCompressingGallery] = useState(false);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const categoryMap = useMemo(() => {
    const m = new Map<string, Categoria>();
    for (const c of categorias) m.set(c.id, c);
    return m;
  }, [categorias]);

  const sortedCategories = useMemo(
    () => [...categorias].sort((a, b) => a.orden - b.orden),
    [categorias]
  );

  const activeFilterCategory = useMemo(
    () => (filterCat !== 'all' ? categoryMap.get(filterCat) ?? null : null),
    [filterCat, categoryMap]
  );

  const isFilterDesayunos = isDesayunosCategory(activeFilterCategory);

  const selectedFormCategory = useMemo(
    () => (form.categoria_id ? categoryMap.get(form.categoria_id) ?? null : null),
    [form.categoria_id, categoryMap]
  );

  const isFormDesayunos = isDesayunosCategory(selectedFormCategory);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return productos.filter((p) => {
      if (filterCat !== 'all' && p.categoria_id !== filterCat) return false;
      if (filterStatus !== 'all' && p.estado !== filterStatus) return false;
      if (filterSubType !== 'all') {
        const prodCat = categoryMap.get(p.categoria_id ?? '') ?? null;
        if (isFilterDesayunos) {
          if (normalizeDesayunoGenero(p.tipo_flor) !== filterSubType) {
            return false;
          }
        } else {
          if (
            isDesayunosCategory(prodCat) ||
            p.tipo_flor.toLowerCase() !== filterSubType.toLowerCase()
          ) {
            return false;
          }
        }
      }
      if (q) {
        const cat = categoryMap.get(p.categoria_id ?? '') ?? null;
        const catName = cat?.nombre ?? '';
        const subLabel = getProductSubLabel(p.tipo_flor, cat);
        const text = `${p.codigo} ${p.titulo} ${p.tipo_flor} ${subLabel} ${catName}`.toLowerCase();
        return text.includes(q);
      }
      return true;
    });
  }, [
    productos,
    search,
    filterCat,
    filterSubType,
    filterStatus,
    isFilterDesayunos,
    categoryMap,
  ]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const openCreateModal = () => {
    const defaultCat = sortedCategories[0] ?? null;
    const autoCode = defaultCat
      ? generateNextSkuCode(defaultCat.prefijo_codigo, productos)
      : 'FLR-001';
    const defaultSubType = isDesayunosCategory(defaultCat)
      ? GENEROS_DESAYUNO[0]
      : 'Rosas';

    setEditingProduct(null);
    setForm({
      categoria_id: defaultCat?.id ?? '',
      codigo: autoCode,
      titulo: '',
      descripcion: '',
      tipo_flor: defaultSubType,
      precio: '',
      precio_mediano: '',
      precio_grande: '',
      etiqueta: '',
      es_promo: false,
      en_galeria_editorial: false,
      estado: 'disponible',
      instagram_url: '',
      orden: String(productos.length + 1),
    });
    setCurrentMainUrl(null);
    setPendingMainImage(null);
    setExistingGalleryUrls([]);
    setPendingGallery([]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (prod: Producto) => {
    const prodCat = categoryMap.get(prod.categoria_id ?? '') ?? null;
    const initialSubType = isDesayunosCategory(prodCat)
      ? normalizeDesayunoGenero(prod.tipo_flor) ?? GENEROS_DESAYUNO[0]
      : prod.tipo_flor || 'Rosas';

    setEditingProduct(prod);
    setForm({
      categoria_id: prod.categoria_id ?? '',
      codigo: prod.codigo,
      titulo: prod.titulo,
      descripcion: prod.descripcion ?? '',
      tipo_flor: initialSubType,
      precio: String(prod.precio),
      precio_mediano:
        prod.precio_mediano !== null && prod.precio_mediano !== undefined
          ? String(prod.precio_mediano)
          : '',
      precio_grande:
        prod.precio_grande !== null && prod.precio_grande !== undefined
          ? String(prod.precio_grande)
          : '',
      etiqueta: prod.etiqueta ?? '',
      es_promo: prod.es_promo,
      en_galeria_editorial: prod.en_galeria_editorial,
      estado: prod.estado,
      instagram_url: prod.instagram_url ?? '',
      orden: String(prod.orden ?? 0),
    });
    setCurrentMainUrl(prod.imagen_url);
    setPendingMainImage(null);
    setExistingGalleryUrls(prod.galeria_urls ?? []);
    setPendingGallery([]);
    setFormError(null);
    setModalOpen(true);
  };

  const handleCategorySelectChange = (newCategoryId: string) => {
    const chosenCat = categoryMap.get(newCategoryId) ?? null;
    const chosenIsDesayunos = isDesayunosCategory(chosenCat);

    setForm((prev) => {
      let nextSubType = prev.tipo_flor;
      if (chosenIsDesayunos) {
        nextSubType =
          normalizeDesayunoGenero(prev.tipo_flor) ?? GENEROS_DESAYUNO[0];
      } else if (!(TIPOS_FLOR as readonly string[]).includes(prev.tipo_flor)) {
        nextSubType = 'Rosas';
      }

      // Automatically calculate next available SKU when creating a new product
      if (!editingProduct) {
        const nextCode = chosenCat
          ? generateNextSkuCode(chosenCat.prefijo_codigo, productos)
          : prev.codigo;
        return {
          ...prev,
          categoria_id: newCategoryId,
          codigo: nextCode,
          tipo_flor: nextSubType,
        };
      }
      return {
        ...prev,
        categoria_id: newCategoryId,
        tipo_flor: nextSubType,
      };
    });
  };

  const handleRegenerateSku = () => {
    const chosenCat = categoryMap.get(form.categoria_id);
    if (!chosenCat) return;
    const nextCode = generateNextSkuCode(chosenCat.prefijo_codigo, productos);
    setForm((prev) => ({ ...prev, codigo: nextCode }));
  };

  const totalGalleryCount = existingGalleryUrls.length + pendingGallery.length;

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const remainingSlots = Math.max(0, 3 - totalGalleryCount);
    const filesToProcess = files.slice(0, remainingSlots);
    if (filesToProcess.length === 0) return;

    setCompressingGallery(true);
    setFormError(null);
    try {
      const results = await Promise.all(
        filesToProcess.map((f) =>
          compressImageToWebp(f, { maxDimension: 1000, quality: 0.84 })
        )
      );
      setPendingGallery((prev) => [
        ...prev,
        ...results.map((result) => ({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          result,
        })),
      ]);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Error al comprimir las fotos de galería.'
      );
    } finally {
      setCompressingGallery(false);
    }
  };

  const skuDuplicate = isSkuCodeDuplicate(
    form.codigo,
    productos,
    editingProduct?.id
  );

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const normalizedCode = normalizeSkuCode(form.codigo);
    if (!normalizedCode) {
      setFormError('Debes ingresar un código único para el ramo (ej. CUM-001).');
      return;
    }

    if (isSkuCodeDuplicate(normalizedCode, productos, editingProduct?.id)) {
      setFormError(
        `El código "${normalizedCode}" ya existe en el catálogo. Usa un código único.`
      );
      return;
    }

    if (!form.titulo.trim()) {
      setFormError('Ingresa el título del ramo.');
      return;
    }

    const basePrice = Number(form.precio);
    if (Number.isNaN(basePrice) || basePrice < 0) {
      setFormError('Ingresa un precio válido (mayor o igual a 0).');
      return;
    }

    const medPrice =
      form.precio_mediano.trim() === '' ? null : Number(form.precio_mediano);
    const largePrice =
      form.precio_grande.trim() === '' ? null : Number(form.precio_grande);

    if (medPrice !== null && (Number.isNaN(medPrice) || medPrice < 0)) {
      setFormError('El precio Mediano (M) no es válido.');
      return;
    }
    if (largePrice !== null && (Number.isNaN(largePrice) || largePrice < 0)) {
      setFormError('El precio Grande (G) no es válido.');
      return;
    }

    setSaving(true);
    try {
      const urlsToCleanup: (string | null | undefined)[] = [];

      let finalMainUrl = currentMainUrl;
      if (pendingMainImage) {
        finalMainUrl = await uploadImageFile(pendingMainImage.file, 'productos');
        if (editingProduct?.imagen_url && editingProduct.imagen_url !== finalMainUrl) {
          urlsToCleanup.push(editingProduct.imagen_url);
        }
      } else if (editingProduct?.imagen_url && !currentMainUrl) {
        urlsToCleanup.push(editingProduct.imagen_url);
      }

      const uploadedExtraUrls: string[] = [];
      for (const item of pendingGallery) {
        const uploadedUrl = await uploadImageFile(item.result.file, 'productos');
        uploadedExtraUrls.push(uploadedUrl);
      }

      const finalGalleryUrls = [...existingGalleryUrls, ...uploadedExtraUrls].slice(
        0,
        3
      );

      if (editingProduct) {
        const removedOldGallery = (editingProduct.galeria_urls ?? []).filter(
          (oldUrl) => !finalGalleryUrls.includes(oldUrl)
        );
        urlsToCleanup.push(...removedOldGallery);
      }

      const payload = {
        codigo: normalizedCode,
        titulo: form.titulo.trim(),
        descripcion: form.descripcion.trim() || null,
        categoria_id: form.categoria_id || null,
        tipo_flor: form.tipo_flor,
        precio: basePrice,
        precio_mediano: medPrice,
        precio_grande: largePrice,
        etiqueta: form.etiqueta || null,
        es_promo: form.es_promo,
        en_galeria_editorial: form.en_galeria_editorial,
        estado: form.estado,
        imagen_url: finalMainUrl,
        galeria_urls: finalGalleryUrls,
        instagram_url: form.instagram_url.trim() || null,
        orden: Number(form.orden) || 0,
      };

      if (editingProduct) {
        await updateProducto(editingProduct.id, payload);
        if (urlsToCleanup.length > 0) {
          await deleteStorageUrls(urlsToCleanup);
        }
        showToast(`Ramo ${normalizedCode} actualizado correctamente.`);
      } else {
        await createProducto(payload);
        showToast(`Ramo ${normalizedCode} creado y publicado en el catálogo.`);
      }

      setModalOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al guardar el ramo.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEstado = async (prod: Producto) => {
    const nextEstado: EstadoProducto =
      prod.estado === 'disponible' ? 'agotado' : 'disponible';
    try {
      await updateProducto(prod.id, { estado: nextEstado });
      showToast(
        `${prod.codigo} marcado como ${
          nextEstado === 'disponible' ? 'Disponible' : 'Agotado'
        }.`
      );
    } catch {
      showToast('No se pudo actualizar el estado.');
    }
  };

  const handleDelete = async (prod: Producto) => {
    const confirmed = window.confirm(
      `¿Eliminar definitivamente "${prod.titulo}" (${prod.codigo}) y sus imágenes del catálogo?`
    );
    if (!confirmed) return;

    setDeletingId(prod.id);
    try {
      await deleteProducto(prod);
      showToast(`Ramo ${prod.codigo} eliminado correctamente.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'No se pudo eliminar el ramo.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-900 flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Controls */}
      <div className="rounded-3xl bg-ff-surface border border-ff-border p-4 sm:p-5 shadow-ff-soft space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-medium text-ff-text">
              Ramos & Arreglos ({productos.length})
            </h2>
            <p className="text-xs text-ff-muted mt-0.5">
              Gestiona códigos SKU, precios P/M/G, fotos optimizadas en WebP y estado de disponibilidad.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-2xl bg-ff-vino text-ff-bg text-sm font-semibold hover:bg-ff-burdeos transition-colors shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo ramo</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ff-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por código (ej. CUM-001) o título..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filtrar por categoría"
              value={filterCat}
              onChange={(e) => {
                setFilterCat(e.target.value);
                setFilterSubType('all');
              }}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
            >
              <option value="all">Todas las categorías</option>
              {sortedCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} ({c.prefijo_codigo})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label={
                isFilterDesayunos
                  ? 'Filtrar desayunos por género'
                  : 'Filtrar por tipo de flor'
              }
              value={filterSubType}
              onChange={(e) => setFilterSubType(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
            >
              {isFilterDesayunos ? (
                <>
                  <option value="all">Para: Todos</option>
                  {GENEROS_DESAYUNO.map((genero) => (
                    <option key={genero} value={genero}>
                      {genero}
                    </option>
                  ))}
                </>
              ) : (
                <>
                  <option value="all">Flor: Todas</option>
                  {TIPOS_FLOR.map((flor) => (
                    <option key={flor} value={flor}>
                      {flor}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filtrar por estado"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
            >
              <option value="all">Todos</option>
              <option value="disponible">Disponible</option>
              <option value="agotado">Agotado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Cards List (100% Mobile-Friendly) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredProducts.map((prod) => {
          const cat = categoryMap.get(prod.categoria_id ?? '');
          const isAgotado = prod.estado === 'agotado';

          return (
            <div
              key={prod.id}
              className="rounded-2xl bg-ff-surface border border-ff-border p-3.5 sm:p-4 shadow-ff-card flex gap-3.5 sm:gap-4 items-start"
            >
              {/* Thumbnail */}
              <div className="relative h-28 w-20 sm:h-32 sm:w-24 shrink-0 overflow-hidden rounded-xl bg-ff-blush border border-ff-border">
                <img
                  src={prod.imagen_url || '/demo/cum-001.jpg'}
                  alt={prod.titulo}
                  className={`h-full w-full object-cover ${
                    isAgotado ? 'grayscale opacity-75' : ''
                  }`}
                />
                <span className="absolute top-1.5 left-1.5 rounded-full bg-ff-burdeos/90 px-2 py-0.5 text-[10px] font-bold tracking-wider text-ff-bg">
                  {prod.codigo}
                </span>
              </div>

              {/* Info + Quick Actions */}
              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="text-[11px] font-semibold text-ff-muted">
                      {cat?.nombre ?? 'Sin categoría'} ·{' '}
                      {getProductSubLabel(prod.tipo_flor, cat)}
                    </span>
                    {prod.es_promo && (
                      <span className="rounded-full bg-ff-cereza px-2 py-0.5 text-[10px] font-bold text-white">
                        Promo
                      </span>
                    )}
                    {prod.en_galeria_editorial && (
                      <span className="rounded-full bg-ff-blush px-2 py-0.5 text-[10px] font-bold text-ff-vino">
                        Editorial
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-base sm:text-lg font-medium text-ff-text leading-snug truncate">
                    {prod.titulo}
                  </h3>
                  <p className="text-sm font-bold text-ff-vino mt-0.5">
                    {formatProductPriceRange(prod)}
                  </p>
                </div>

                {/* Action buttons (>= 40-44px touch targets) */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-ff-border/70">
                  <button
                    type="button"
                    onClick={() => handleToggleEstado(prod)}
                    className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold transition-colors ${
                      isAgotado
                        ? 'bg-ff-blush text-ff-cereza hover:bg-emerald-50 hover:text-emerald-700'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-ff-blush hover:text-ff-cereza'
                    }`}
                  >
                    {isAgotado ? 'Agotado' : 'Disponible'}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(prod)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg text-xs font-semibold text-ff-vino hover:bg-ff-blush"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Editar
                  </button>

                  <button
                    type="button"
                    disabled={deletingId === prod.id}
                    onClick={() => handleDelete(prod)}
                    className="inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-surface text-xs font-semibold text-ff-cereza hover:bg-ff-blush disabled:opacity-50"
                  >
                    {deletingId === prod.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    Borrar
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="rounded-3xl bg-ff-surface border border-ff-border p-10 text-center text-sm text-ff-muted">
          No hay ramos que coincidan con el filtro actual.
        </div>
      )}

      {/* Create / Edit Bouquet Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-title"
        >
          <div
            className="fixed inset-0 bg-ff-burdeos/70 backdrop-blur-sm"
            onClick={() => !saving && setModalOpen(false)}
          />

          <div className="relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-ff-surface border border-ff-border shadow-2xl">
            <div className="sticky top-0 z-20 flex items-center justify-between px-5 sm:px-6 py-4 bg-ff-surface border-b border-ff-border">
              <h3
                id="product-form-title"
                className="font-serif text-xl sm:text-2xl font-medium text-ff-text"
              >
                {editingProduct
                  ? `Editar ramo (${editingProduct.codigo})`
                  : 'Crear nuevo ramo'}
              </h3>
              <button
                type="button"
                onClick={() => !saving && setModalOpen(false)}
                aria-label="Cerrar formulario"
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 rounded-full text-ff-vino hover:bg-ff-blush"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-5">
              {formError && (
                <div className="rounded-2xl bg-ff-blush border border-ff-cereza/35 p-3.5 text-xs sm:text-sm font-medium text-ff-cereza flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Category + Auto-Generated SKU Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="prod-category"
                    className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                  >
                    Categoría *
                  </label>
                  <select
                    id="prod-category"
                    required
                    value={form.categoria_id}
                    onChange={(e) => handleCategorySelectChange(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                  >
                    {sortedCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre} ({cat.prefijo_codigo})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="prod-codigo"
                      className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                    >
                      Código SKU único *
                    </label>
                    <button
                      type="button"
                      onClick={handleRegenerateSku}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-ff-vino hover:underline"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Autogenerar
                    </button>
                  </div>
                  <input
                    id="prod-codigo"
                    type="text"
                    required
                    value={form.codigo}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        codigo: e.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="CUM-001"
                    className={`w-full min-h-[46px] px-3.5 rounded-xl border font-bold tracking-wider text-sm focus:outline-none ${
                      skuDuplicate
                        ? 'border-ff-cereza bg-ff-blush/50 text-ff-cereza'
                        : 'border-ff-border bg-ff-bg/60 text-ff-vino focus:border-ff-vino'
                    }`}
                  />
                  {skuDuplicate ? (
                    <p className="text-[11px] font-semibold text-ff-cereza">
                      Este código ya existe en el catálogo. Elige uno distinto.
                    </p>
                  ) : (
                    <p className="text-[11px] text-ff-muted">
                      Se calcula automáticamente según la categoría (editable).
                    </p>
                  )}
                </div>
              </div>

              {/* Title + Flower Type / Desayunos Gender */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label
                    htmlFor="prod-titulo"
                    className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                  >
                    {isFormDesayunos
                      ? 'Título del desayuno *'
                      : 'Título del ramo *'}
                  </label>
                  <input
                    id="prod-titulo"
                    type="text"
                    required
                    value={form.titulo}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, titulo: e.target.value }))
                    }
                    placeholder={
                      isFormDesayunos
                        ? 'Ej. Desayuno Sorpresa Clásico'
                        : 'Ej. Ramo Primavera Carmesí'
                    }
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="prod-flor"
                    className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                  >
                    {isFormDesayunos ? 'Para / Género' : 'Tipo de flor'}
                  </label>
                  <select
                    id="prod-flor"
                    value={form.tipo_flor}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, tipo_flor: e.target.value }))
                    }
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                  >
                    {isFormDesayunos
                      ? GENEROS_DESAYUNO.map((genero) => (
                          <option key={genero} value={genero}>
                            {genero}
                          </option>
                        ))
                      : TIPOS_FLOR.map((flor) => (
                          <option key={flor} value={flor}>
                            {flor}
                          </option>
                        ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label
                  htmlFor="prod-desc"
                  className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                >
                  Descripción
                </label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  value={form.descripcion}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, descripcion: e.target.value }))
                  }
                  placeholder={
                    isFormDesayunos
                      ? 'Describe el contenido del desayuno, presentación, bebida o detalles especiales...'
                      : 'Describe las flores, envoltura, base o detalles especiales...'
                  }
                  className="w-full p-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                />
              </div>

              {/* Pricing P / M / G */}
              <div className="rounded-2xl bg-ff-bg border border-ff-border p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-ff-vino">
                    Precios (USD)
                  </span>
                  <span className="text-[11px] text-ff-muted">
                    Deja M y G vacíos si es precio único
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="prod-precio"
                      className="text-xs font-semibold text-ff-text"
                    >
                      Precio base / P *
                    </label>
                    <input
                      id="prod-precio"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={form.precio}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, precio: e.target.value }))
                      }
                      placeholder="18.00"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-ff-border bg-ff-surface text-sm font-semibold focus:outline-none focus:border-ff-vino"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="prod-precio-m"
                      className="text-xs font-semibold text-ff-muted"
                    >
                      Mediano (M) — opcional
                    </label>
                    <input
                      id="prod-precio-m"
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.precio_mediano}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          precio_mediano: e.target.value,
                        }))
                      }
                      placeholder="25.00"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-ff-border bg-ff-surface text-sm focus:outline-none focus:border-ff-vino"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="prod-precio-g"
                      className="text-xs font-semibold text-ff-muted"
                    >
                      Grande (G) — opcional
                    </label>
                    <input
                      id="prod-precio-g"
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.precio_grande}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          precio_grande: e.target.value,
                        }))
                      }
                      placeholder="36.00"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-ff-border bg-ff-surface text-sm focus:outline-none focus:border-ff-vino"
                    />
                  </div>
                </div>
              </div>

              {/* Badge, Status, Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="prod-etiqueta"
                    className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                  >
                    Etiqueta visual
                  </label>
                  <select
                    id="prod-etiqueta"
                    value={form.etiqueta}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, etiqueta: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                  >
                    {ETIQUETAS_PRODUCTO.map((et) => (
                      <option key={et || 'none'} value={et}>
                        {et || 'Ninguna'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="prod-estado"
                    className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                  >
                    Estado
                  </label>
                  <select
                    id="prod-estado"
                    value={form.estado}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        estado: e.target.value as EstadoProducto,
                      }))
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                  >
                    <option value="disponible">Disponible</option>
                    <option value="agotado">Agotado</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-3 min-h-[48px] px-4 rounded-2xl border border-ff-border bg-ff-bg/50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.es_promo}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, es_promo: e.target.checked }))
                    }
                    className="h-4 w-4 accent-ff-vino rounded"
                  />
                  <span className="text-sm font-medium text-ff-text">
                    Incluir en <strong>Ofertas</strong>
                  </span>
                </label>

                <label className="flex items-center gap-3 min-h-[48px] px-4 rounded-2xl border border-ff-border bg-ff-bg/50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.en_galeria_editorial}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        en_galeria_editorial: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-ff-vino rounded"
                  />
                  <span className="text-sm font-medium text-ff-text inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-ff-vino" />
                    Mostrar en <strong>Galería Editorial</strong>
                  </span>
                </label>
              </div>

              {/* Instagram Link */}
              <div className="space-y-1.5">
                <label
                  htmlFor="prod-ig"
                  className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                >
                  Enlace de Instagram (opcional)
                </label>
                <input
                  id="prod-ig"
                  type="url"
                  value={form.instagram_url}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      instagram_url: e.target.value,
                    }))
                  }
                  placeholder="https://www.instagram.com/p/..."
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                />
                <p className="text-[11px] text-ff-muted">
                  Se muestra como botón &ldquo;Ver en Instagram&rdquo; dentro del detalle (nunca como imagen directa).
                </p>
              </div>

              {/* Main Photo Uploader with WebP Compression */}
              <WebpImageUploader
                label="Foto principal del ramo"
                currentUrl={currentMainUrl}
                pendingResult={pendingMainImage}
                onCompressed={(res) => setPendingMainImage(res)}
                onClear={() => {
                  setPendingMainImage(null);
                  setCurrentMainUrl(null);
                }}
              />

              {/* Optional Secondary Gallery (up to 3 photos) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text">
                    Galería adicional ({totalGalleryCount}/3)
                  </span>
                  {totalGalleryCount < 3 && (
                    <label className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-ff-blush text-ff-vino text-xs font-semibold hover:bg-ff-vino hover:text-ff-bg transition-colors cursor-pointer">
                      {compressingGallery ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5" />
                      )}
                      <span>Agregar fotos</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleGalleryUpload}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>

                {totalGalleryCount > 0 && (
                  <div className="grid grid-cols-3 gap-3">
                    {existingGalleryUrls.map((url) => (
                      <div
                        key={url}
                        className="relative aspect-[4/5] rounded-xl overflow-hidden border border-ff-border bg-ff-blush"
                      >
                        <img
                          src={url}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setExistingGalleryUrls((prev) =>
                              prev.filter((u) => u !== url)
                            )
                          }
                          aria-label="Quitar foto de galería"
                          className="absolute top-1.5 right-1.5 h-7 w-7 rounded-full bg-ff-burdeos/85 text-white flex items-center justify-center"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    {pendingGallery.map((item) => (
                      <div
                        key={item.id}
                        className="relative aspect-[4/5] rounded-xl overflow-hidden border border-emerald-400 bg-ff-blush"
                      >
                        <img
                          src={item.result.previewUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute bottom-1 left-1 right-1 rounded bg-emerald-700/90 px-1.5 py-0.5 text-[9px] font-bold text-white text-center truncate">
                          {formatBytes(item.result.compressedSizeBytes)} (-
                          {item.result.savedPercent}%)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingGallery((prev) =>
                              prev.filter((p) => p.id !== item.id)
                            )
                          }
                          aria-label="Quitar foto nueva"
                          className="absolute top-1.5 right-1.5 h-7 w-7 rounded-full bg-ff-burdeos/85 text-white flex items-center justify-center"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Footer */}
              <div className="pt-4 border-t border-ff-border flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="min-h-[46px] px-5 rounded-2xl border border-ff-border bg-ff-bg text-sm font-semibold text-ff-text hover:bg-ff-blush"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || skuDuplicate}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-2xl bg-ff-vino text-ff-bg text-sm font-semibold hover:bg-ff-burdeos disabled:opacity-50 transition-colors"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Guardando...
                    </>
                  ) : editingProduct ? (
                    'Guardar cambios'
                  ) : (
                    'Publicar ramo'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
