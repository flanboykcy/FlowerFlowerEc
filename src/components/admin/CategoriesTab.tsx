import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import {
  GRUPOS_MENU_META,
  type Categoria,
  type GrupoMenu,
} from '../../types/catalog';
import type { CompressedImageResult } from '../../utils/imageCompressor';
import { normalizePrefix, slugify } from '../../utils/sku';
import { WebpImageUploader } from './WebpImageUploader';

interface CatFormState {
  nombre: string;
  prefijo_codigo: string;
  grupo_menu: GrupoMenu;
  badge: string;
  activo: boolean;
}

export function CategoriesTab() {
  const {
    categorias,
    productos,
    uploadImageFile,
    deleteStorageUrls,
    createCategoria,
    updateCategoria,
    deleteCategoria,
  } = useCatalog();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Categoria | null>(null);
  const [form, setForm] = useState<CatFormState>({
    nombre: '',
    prefijo_codigo: '',
    grupo_menu: 'ocasion',
    badge: '',
    activo: true,
  });
  const [currentCoverUrl, setCurrentCoverUrl] = useState<string | null>(null);
  const [pendingCover, setPendingCover] =
    useState<CompressedImageResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const sortedCategories = useMemo(
    () => [...categorias].sort((a, b) => a.orden - b.orden),
    [categorias]
  );

  const countByCat = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of productos) {
      if (p.categoria_id) {
        map.set(p.categoria_id, (map.get(p.categoria_id) ?? 0) + 1);
      }
    }
    return map;
  }, [productos]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const openCreate = () => {
    setEditingCat(null);
    setForm({
      nombre: '',
      prefijo_codigo: '',
      grupo_menu: 'ocasion',
      badge: '',
      activo: true,
    });
    setCurrentCoverUrl(null);
    setPendingCover(null);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: Categoria) => {
    setEditingCat(cat);
    setForm({
      nombre: cat.nombre,
      prefijo_codigo: cat.prefijo_codigo,
      grupo_menu: cat.grupo_menu,
      badge: cat.badge ?? '',
      activo: cat.activo,
    });
    setCurrentCoverUrl(cat.imagen_portada_url);
    setPendingCover(null);
    setError(null);
    setModalOpen(true);
  };

  const handleToggleActive = async (cat: Categoria) => {
    try {
      await updateCategoria(cat.id, { activo: !cat.activo });
      showToast(
        `${cat.nombre} ${!cat.activo ? 'activada' : 'ocultada'} en el catálogo público.`
      );
    } catch {
      showToast('No se pudo actualizar la categoría.');
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sortedCategories.length) return;

    const current = sortedCategories[index];
    const neighbor = sortedCategories[targetIdx];

    try {
      await Promise.all([
        updateCategoria(current.id, { orden: neighbor.orden }),
        updateCategoria(neighbor.id, { orden: current.orden }),
      ]);
      showToast('Orden de categorías actualizado.');
    } catch {
      showToast('No se pudo reordenar la categoría.');
    }
  };

  const handleDelete = async (cat: Categoria) => {
    const linked = countByCat.get(cat.id) ?? 0;
    const confirmed = window.confirm(
      linked > 0
        ? `La categoría "${cat.nombre}" tiene ${linked} ramo(s) asociados (quedarán sin categoría). ¿Deseas eliminarla?`
        : `¿Eliminar la categoría "${cat.nombre}" (${cat.prefijo_codigo})?`
    );
    if (!confirmed) return;

    try {
      await deleteCategoria(cat);
      showToast(`Categoría "${cat.nombre}" eliminada.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'No se pudo eliminar la categoría.'
      );
    }
  };

  const cleanPrefix = normalizePrefix(form.prefijo_codigo);
  const prefixTaken = categorias.some(
    (c) =>
      c.id !== editingCat?.id &&
      normalizePrefix(c.prefijo_codigo) === cleanPrefix &&
      cleanPrefix.length > 0
  );

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.nombre.trim()) {
      setError('Ingresa el nombre de la categoría.');
      return;
    }

    if (cleanPrefix.length < 2 || cleanPrefix.length > 4) {
      setError('El prefijo debe tener entre 2 y 4 letras en mayúsculas (ej. CUM, BOX).');
      return;
    }

    if (prefixTaken) {
      setError(`El prefijo "${cleanPrefix}" ya está en uso por otra categoría.`);
      return;
    }

    const baseSlug = editingCat ? editingCat.slug : slugify(form.nombre);
    if (!baseSlug) {
      setError('Nombre de categoría inválido para generar URL.');
      return;
    }

    setSaving(true);
    try {
      let finalCoverUrl = currentCoverUrl;
      const oldCoverToCleanup: (string | null | undefined)[] = [];

      if (pendingCover) {
        finalCoverUrl = await uploadImageFile(pendingCover.file, 'categorias');
        if (
          editingCat?.imagen_portada_url &&
          editingCat.imagen_portada_url !== finalCoverUrl
        ) {
          oldCoverToCleanup.push(editingCat.imagen_portada_url);
        }
      } else if (editingCat?.imagen_portada_url && !currentCoverUrl) {
        oldCoverToCleanup.push(editingCat.imagen_portada_url);
      }

      if (editingCat) {
        await updateCategoria(editingCat.id, {
          nombre: form.nombre.trim(),
          prefijo_codigo: cleanPrefix,
          grupo_menu: form.grupo_menu,
          badge: form.badge.trim() || null,
          activo: form.activo,
          imagen_portada_url: finalCoverUrl,
        });
        if (oldCoverToCleanup.length > 0) {
          await deleteStorageUrls(oldCoverToCleanup);
        }
        showToast(`Categoría "${form.nombre.trim()}" actualizada.`);
      } else {
        const slugExists = categorias.some((c) => c.slug === baseSlug);
        const uniqueSlug = slugExists
          ? `${baseSlug}-${cleanPrefix.toLowerCase()}`
          : baseSlug;
        const maxOrden = sortedCategories.reduce(
          (acc, c) => Math.max(acc, c.orden),
          0
        );

        await createCategoria({
          nombre: form.nombre.trim(),
          slug: uniqueSlug,
          prefijo_codigo: cleanPrefix,
          grupo_menu: form.grupo_menu,
          badge: form.badge.trim() || null,
          imagen_portada_url: finalCoverUrl,
          activo: form.activo,
          orden: maxOrden + 1,
        });
        showToast(`Categoría "${form.nombre.trim()}" (${cleanPrefix}) creada.`);
      }

      setModalOpen(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al guardar la categoría.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-900 flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header Card */}
      <div className="rounded-3xl bg-ff-surface border border-ff-border p-4 sm:p-5 shadow-ff-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-medium text-ff-text">
            Categorías & Prefijos de Código ({categorias.length})
          </h2>
          <p className="text-xs text-ff-muted mt-0.5">
            Define los prefijos SKU (2–4 letras), el grupo del Mega-Menú, badges y portadas en WebP.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-2xl bg-ff-vino text-ff-bg text-sm font-semibold hover:bg-ff-burdeos transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva categoría</span>
        </button>
      </div>

      {/* Category List */}
      <div className="space-y-3">
        {sortedCategories.map((cat, idx) => (
          <div
            key={cat.id}
            className={`rounded-2xl bg-ff-surface border p-3.5 sm:p-4 shadow-ff-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              cat.activo ? 'border-ff-border' : 'border-ff-border opacity-65'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-ff-blush border border-ff-border">
                <img
                  src={cat.imagen_portada_url || '/demo/cum-001.jpg'}
                  alt={cat.nombre}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-ff-burdeos px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-ff-bg">
                    {cat.prefijo_codigo}
                  </span>
                  <span className="rounded-full bg-ff-blush px-2.5 py-0.5 text-[11px] font-semibold text-ff-vino">
                    {GRUPOS_MENU_META[cat.grupo_menu].label}
                  </span>
                  {cat.badge && (
                    <span className="rounded-full bg-ff-cereza px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      {cat.badge}
                    </span>
                  )}
                </div>

                <h3 className="font-serif text-lg font-medium text-ff-text mt-1 truncate">
                  {cat.nombre}
                </h3>
                <p className="text-xs text-ff-muted">
                  {countByCat.get(cat.id) ?? 0} ramo(s) · Orden #{cat.orden}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="inline-flex items-center rounded-xl border border-ff-border bg-ff-bg overflow-hidden">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  aria-label="Subir posición"
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-ff-vino hover:bg-ff-blush disabled:opacity-35"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === sortedCategories.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  aria-label="Bajar posición"
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-ff-vino hover:bg-ff-blush disabled:opacity-35 border-l border-ff-border"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleToggleActive(cat)}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold ${
                  cat.activo
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-ff-blush text-ff-muted'
                }`}
              >
                {cat.activo ? 'Activa' : 'Oculta'}
              </button>

              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg text-xs font-semibold text-ff-vino hover:bg-ff-blush"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Editar
              </button>

              <button
                type="button"
                onClick={() => handleDelete(cat)}
                aria-label={`Eliminar ${cat.nombre}`}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-xl border border-ff-border text-xs font-semibold text-ff-cereza hover:bg-ff-blush"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Category Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-ff-burdeos/70 backdrop-blur-sm"
            onClick={() => !saving && setModalOpen(false)}
          />

          <div className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-ff-surface border border-ff-border shadow-2xl">
            <div className="sticky top-0 z-20 flex items-center justify-between px-5 py-4 bg-ff-surface border-b border-ff-border">
              <h3 className="font-serif text-xl font-medium text-ff-text">
                {editingCat ? `Editar ${editingCat.nombre}` : 'Nueva categoría'}
              </h3>
              <button
                type="button"
                onClick={() => !saving && setModalOpen(false)}
                aria-label="Cerrar modal"
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 rounded-full text-ff-vino hover:bg-ff-blush"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              {error && (
                <div className="rounded-xl bg-ff-blush border border-ff-cereza/35 p-3 text-xs font-medium text-ff-cereza flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="cat-nombre"
                  className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                >
                  Nombre de la categoría *
                </label>
                <input
                  id="cat-nombre"
                  type="text"
                  required
                  value={form.nombre}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, nombre: e.target.value }))
                  }
                  placeholder="Ej. Graduaciones"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="cat-prefijo"
                    className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                  >
                    Prefijo SKU (2–4 letras) *
                  </label>
                  <input
                    id="cat-prefijo"
                    type="text"
                    required
                    maxLength={4}
                    value={form.prefijo_codigo}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        prefijo_codigo: normalizePrefix(e.target.value),
                      }))
                    }
                    placeholder="GRA"
                    className={`w-full min-h-[44px] px-3.5 rounded-xl border font-bold tracking-wider text-sm focus:outline-none ${
                      prefixTaken
                        ? 'border-ff-cereza bg-ff-blush/50 text-ff-cereza'
                        : 'border-ff-border bg-ff-bg/60 text-ff-vino focus:border-ff-vino'
                    }`}
                  />
                  {prefixTaken && (
                    <p className="text-[11px] font-semibold text-ff-cereza">
                      Prefijo ya utilizado.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cat-badge"
                    className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                  >
                    Badge opcional
                  </label>
                  <input
                    id="cat-badge"
                    type="text"
                    maxLength={12}
                    value={form.badge}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, badge: e.target.value }))
                    }
                    placeholder="TOP, Nuevo..."
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cat-grupo"
                  className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                >
                  Grupo del Mega-Menú
                </label>
                <select
                  id="cat-grupo"
                  value={form.grupo_menu}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      grupo_menu: e.target.value as GrupoMenu,
                    }))
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                >
                  <option value="ocasion">Por Ocasión</option>
                  <option value="temporada">Por Temporada</option>
                  <option value="estilo">Por Estilo</option>
                </select>
              </div>

              <label className="flex items-center gap-3 min-h-[46px] px-4 rounded-xl border border-ff-border bg-ff-bg/50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.activo}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, activo: e.target.checked }))
                  }
                  className="h-4 w-4 accent-ff-vino"
                />
                <span className="text-sm font-medium text-ff-text">
                  Categoría activa y visible en el catálogo público
                </span>
              </label>

              <WebpImageUploader
                label="Imagen de portada (.webp)"
                currentUrl={currentCoverUrl}
                pendingResult={pendingCover}
                onCompressed={(res) => setPendingCover(res)}
                onClear={() => {
                  setPendingCover(null);
                  setCurrentCoverUrl(null);
                }}
              />

              <div className="pt-3 border-t border-ff-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] px-5 rounded-xl border border-ff-border bg-ff-bg text-sm font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || prefixTaken}
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-xl bg-ff-vino text-ff-bg text-sm font-semibold hover:bg-ff-burdeos disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingCat ? 'Guardar categoría' : 'Crear categoría'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
