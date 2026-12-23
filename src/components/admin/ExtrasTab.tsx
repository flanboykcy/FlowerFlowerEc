import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import {
  CATEGORIAS_EXTRAS_SUGERIDAS,
  type Extra,
} from '../../types/catalog';
import { formatPrice } from '../../utils/format';
import type { CompressedImageResult } from '../../utils/imageCompressor';
import { getExtraCategoryIcon } from '../ExtrasSection';
import { WebpImageUploader } from './WebpImageUploader';

const CUSTOM_CATEGORY_VALUE = '__custom__';

interface ExtraFormState {
  nombre: string;
  categoriaChoice: string;
  categoriaCustom: string;
  precio: string;
  unidad: string;
  descripcion: string;
  activo: boolean;
  orden: string;
}

export function ExtrasTab() {
  const {
    extras,
    uploadImageFile,
    deleteStorageUrls,
    createExtra,
    updateExtra,
    deleteExtra,
  } = useCatalog();

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<string>('all');
  const [filterActive, setFilterActive] = useState<string>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingExtra, setEditingExtra] = useState<Extra | null>(null);
  const [form, setForm] = useState<ExtraFormState>({
    nombre: '',
    categoriaChoice: 'Chocolates',
    categoriaCustom: '',
    precio: '',
    unidad: 'c/u',
    descripcion: '',
    activo: true,
    orden: '1',
  });

  const [currentImgUrl, setCurrentImgUrl] = useState<string | null>(null);
  const [pendingImg, setPendingImg] = useState<CompressedImageResult | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const sortedExtras = useMemo(
    () => [...extras].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)),
    [extras]
  );

  // Combine existing extra categories + suggested defaults cleanly
  const availableCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of sortedExtras) {
      const c = item.categoria.trim();
      if (c && !seen.has(c.toLowerCase())) {
        seen.add(c.toLowerCase());
        list.push(c);
      }
    }
    for (const suggested of CATEGORIAS_EXTRAS_SUGERIDAS) {
      if (!seen.has(suggested.toLowerCase())) {
        seen.add(suggested.toLowerCase());
        list.push(suggested);
      }
    }
    return list;
  }, [sortedExtras]);

  const filteredExtras = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedExtras.filter((e) => {
      if (filterCat !== 'all' && e.categoria !== filterCat) return false;
      if (filterActive === 'activos' && !e.activo) return false;
      if (filterActive === 'ocultos' && e.activo) return false;
      if (q) {
        const hay = `${e.nombre} ${e.categoria} ${e.descripcion ?? ''} ${e.unidad}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [sortedExtras, search, filterCat, filterActive]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const openCreate = () => {
    const maxOrden = sortedExtras.reduce(
      (acc, e) => Math.max(acc, e.orden ?? 0),
      0
    );
    setEditingExtra(null);
    setForm({
      nombre: '',
      categoriaChoice: availableCategories[0] ?? 'Chocolates',
      categoriaCustom: '',
      precio: '',
      unidad: 'c/u',
      descripcion: '',
      activo: true,
      orden: String(maxOrden + 1),
    });
    setCurrentImgUrl(null);
    setPendingImg(null);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (extra: Extra) => {
    const isKnown = availableCategories.includes(extra.categoria);
    setEditingExtra(extra);
    setForm({
      nombre: extra.nombre,
      categoriaChoice: isKnown ? extra.categoria : CUSTOM_CATEGORY_VALUE,
      categoriaCustom: isKnown ? '' : extra.categoria,
      precio: String(extra.precio),
      unidad: extra.unidad || 'c/u',
      descripcion: extra.descripcion ?? '',
      activo: extra.activo,
      orden: String(extra.orden ?? 0),
    });
    setCurrentImgUrl(extra.imagen_url);
    setPendingImg(null);
    setError(null);
    setModalOpen(true);
  };

  const handleToggleActivo = async (extra: Extra) => {
    try {
      await updateExtra(extra.id, { activo: !extra.activo });
      showToast(
        `"${extra.nombre}" ${!extra.activo ? 'activado' : 'ocultado'} en el catálogo.`
      );
    } catch {
      showToast('No se pudo actualizar el estado del extra.');
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sortedExtras.length) return;
    const current = sortedExtras[index];
    const neighbor = sortedExtras[targetIdx];

    try {
      await Promise.all([
        updateExtra(current.id, { orden: neighbor.orden }),
        updateExtra(neighbor.id, { orden: current.orden }),
      ]);
      showToast('Orden de extras actualizado.');
    } catch {
      showToast('No se pudo reordenar el extra.');
    }
  };

  const handleDelete = async (extra: Extra) => {
    const confirmed = window.confirm(
      `¿Eliminar definitivamente el extra "${extra.nombre}"?`
    );
    if (!confirmed) return;

    setDeletingId(extra.id);
    try {
      await deleteExtra(extra);
      showToast(`Extra "${extra.nombre}" eliminado.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'No se pudo eliminar el extra.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.nombre.trim()) {
      setError('Ingresa el nombre del extra.');
      return;
    }

    const finalCategory =
      form.categoriaChoice === CUSTOM_CATEGORY_VALUE
        ? form.categoriaCustom.trim()
        : form.categoriaChoice.trim();

    if (!finalCategory) {
      setError('Selecciona o escribe una categoría para el extra.');
      return;
    }

    const priceNum = Number(form.precio);
    if (form.precio.trim() === '' || Number.isNaN(priceNum) || priceNum < 0) {
      setError('Ingresa un precio válido (mayor o igual a 0).');
      return;
    }

    setSaving(true);
    try {
      let finalImgUrl = currentImgUrl;
      const urlsToCleanup: (string | null | undefined)[] = [];

      if (pendingImg) {
        finalImgUrl = await uploadImageFile(pendingImg.file, 'extras');
        if (editingExtra?.imagen_url && editingExtra.imagen_url !== finalImgUrl) {
          urlsToCleanup.push(editingExtra.imagen_url);
        }
      } else if (editingExtra?.imagen_url && !currentImgUrl) {
        urlsToCleanup.push(editingExtra.imagen_url);
      }

      const payload = {
        nombre: form.nombre.trim(),
        categoria: finalCategory,
        precio: priceNum,
        unidad: form.unidad.trim() || 'c/u',
        descripcion: form.descripcion.trim() || null,
        imagen_url: finalImgUrl,
        activo: form.activo,
        orden: Number(form.orden) || 0,
      };

      if (editingExtra) {
        await updateExtra(editingExtra.id, payload);
        if (urlsToCleanup.length > 0) {
          await deleteStorageUrls(urlsToCleanup);
        }
        showToast(`Extra "${payload.nombre}" actualizado.`);
      } else {
        await createExtra(payload);
        showToast(`Extra "${payload.nombre}" creado y disponible.`);
      }

      setModalOpen(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al guardar el extra. Verifica que hayas ejecutado supabase/extras.sql en Supabase.'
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

      {/* Header & Filters Card */}
      <div className="rounded-3xl bg-ff-surface border border-ff-border p-4 sm:p-5 shadow-ff-soft space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-medium text-ff-text">
              Extras & Complementos ({extras.length})
            </h2>
            <p className="text-xs text-ff-muted mt-0.5">
              Chocolates, globos, peluches y detalles florales visibles en la vitrina EXTRAS y seleccionables en cada ramo.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-2xl bg-ff-vino text-ff-bg text-sm font-semibold hover:bg-ff-burdeos transition-colors shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo extra</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ff-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar extra por nombre o categoría..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filtrar extras por categoría"
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
            >
              <option value="all">Todas las categorías</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filtrar extras por estado"
              value={filterActive}
              onChange={(e) => setFilterActive(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
            >
              <option value="all">Todos los estados</option>
              <option value="activos">Activos</option>
              <option value="ocultos">Ocultos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Extras List */}
      <div className="space-y-3">
        {filteredExtras.map((extra) => {
          const globalIdx = sortedExtras.findIndex((x) => x.id === extra.id);
          const Icon = getExtraCategoryIcon(extra.categoria);

          return (
            <div
              key={extra.id}
              className={`rounded-2xl bg-ff-surface border p-3.5 sm:p-4 shadow-ff-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                extra.activo ? 'border-ff-border' : 'border-ff-border opacity-65'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#FAF1EA] border border-ff-border flex items-center justify-center text-ff-vino">
                  {extra.imagen_url ? (
                    <img
                      src={extra.imagen_url}
                      alt={extra.nombre}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Icon className="w-6 h-6 stroke-[1.6]" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-ff-blush px-2.5 py-0.5 text-[11px] font-semibold text-ff-vino">
                      {extra.categoria}
                    </span>
                    <span className="text-[11px] text-ff-muted">
                      Orden #{extra.orden}
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-medium text-ff-text mt-1 truncate">
                    {extra.nombre}
                  </h3>
                  <p className="text-sm font-bold text-ff-vino">
                    {formatPrice(extra.precio)}{' '}
                    <span className="text-xs font-medium text-ff-muted">
                      {extra.unidad}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center rounded-xl border border-ff-border bg-ff-bg overflow-hidden">
                  <button
                    type="button"
                    disabled={globalIdx <= 0}
                    onClick={() => handleMove(globalIdx, -1)}
                    aria-label="Subir posición"
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-ff-vino hover:bg-ff-blush disabled:opacity-35"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={
                      globalIdx === -1 || globalIdx >= sortedExtras.length - 1
                    }
                    onClick={() => handleMove(globalIdx, 1)}
                    aria-label="Bajar posición"
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-ff-vino hover:bg-ff-blush disabled:opacity-35 border-l border-ff-border"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleActivo(extra)}
                  className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold ${
                    extra.activo
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-ff-blush text-ff-muted'
                  }`}
                >
                  {extra.activo ? 'Activo' : 'Oculto'}
                </button>

                <button
                  type="button"
                  onClick={() => openEdit(extra)}
                  className="inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg text-xs font-semibold text-ff-vino hover:bg-ff-blush"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Editar
                </button>

                <button
                  type="button"
                  disabled={deletingId === extra.id}
                  onClick={() => handleDelete(extra)}
                  aria-label={`Eliminar ${extra.nombre}`}
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-xl border border-ff-border text-xs font-semibold text-ff-cereza hover:bg-ff-blush disabled:opacity-50"
                >
                  {deletingId === extra.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredExtras.length === 0 && (
        <div className="rounded-3xl bg-ff-surface border border-ff-border p-10 text-center text-sm text-ff-muted">
          No hay extras registrados con ese filtro. Crea uno nuevo o ejecuta{' '}
          <code className="font-mono text-ff-vino">supabase/extras.sql</code> en Supabase.
        </div>
      )}

      {/* Create / Edit Extra Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="extra-form-title"
        >
          <div
            className="fixed inset-0 bg-ff-burdeos/70 backdrop-blur-sm"
            onClick={() => !saving && setModalOpen(false)}
          />

          <div className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-3xl bg-ff-surface border border-ff-border shadow-2xl">
            <div className="sticky top-0 z-20 flex items-center justify-between px-5 py-4 bg-ff-surface border-b border-ff-border">
              <h3
                id="extra-form-title"
                className="font-serif text-xl font-medium text-ff-text"
              >
                {editingExtra ? `Editar "${editingExtra.nombre}"` : 'Nuevo extra'}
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
                  htmlFor="extra-nombre"
                  className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                >
                  Nombre del extra *
                </label>
                <input
                  id="extra-nombre"
                  type="text"
                  required
                  value={form.nombre}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, nombre: e.target.value }))
                  }
                  placeholder="Ej. Ferrero en el ramo"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                />
              </div>

              {/* Category selector + custom category option */}
              <div className="space-y-2">
                <label
                  htmlFor="extra-categoria"
                  className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                >
                  Categoría *
                </label>
                <select
                  id="extra-categoria"
                  value={form.categoriaChoice}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      categoriaChoice: e.target.value,
                    }))
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                >
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value={CUSTOM_CATEGORY_VALUE}>
                    + Nueva categoría personalizada...
                  </option>
                </select>

                {form.categoriaChoice === CUSTOM_CATEGORY_VALUE && (
                  <input
                    type="text"
                    required
                    value={form.categoriaCustom}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        categoriaCustom: e.target.value,
                      }))
                    }
                    placeholder="Escribe el nombre de la nueva categoría (ej. Velas, Joyas)..."
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-vino bg-ff-surface text-sm focus:outline-none"
                  />
                )}
              </div>

              {/* Price + Unit */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="extra-precio"
                    className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                  >
                    Precio (USD) *
                  </label>
                  <input
                    id="extra-precio"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.precio}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, precio: e.target.value }))
                    }
                    placeholder="1.50"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm font-semibold focus:outline-none focus:border-ff-vino"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="extra-unidad"
                    className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                  >
                    Unidad
                  </label>
                  <input
                    id="extra-unidad"
                    type="text"
                    list="extra-unidad-sugerencias"
                    value={form.unidad}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, unidad: e.target.value }))
                    }
                    placeholder="c/u"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                  />
                  <datalist id="extra-unidad-sugerencias">
                    <option value="c/u" />
                    <option value="por letra" />
                    <option value="paquete" />
                    <option value="caja" />
                    <option value="botella" />
                  </datalist>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="extra-desc"
                  className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
                >
                  Descripción (opcional)
                </label>
                <textarea
                  id="extra-desc"
                  rows={2}
                  value={form.descripcion}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      descripcion: e.target.value,
                    }))
                  }
                  placeholder="Detalle breve del complemento..."
                  className="w-full p-3 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
                />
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
                  Extra activo y visible en el catálogo y detalle de ramos
                </span>
              </label>

              <WebpImageUploader
                label="Foto del extra (.webp opcional)"
                helperText="Se guarda en el mismo bucket de Supabase Storage optimizada en .webp. Si no subes foto, se mostrará un ícono editorial."
                currentUrl={currentImgUrl}
                pendingResult={pendingImg}
                onCompressed={(res) => setPendingImg(res)}
                onClear={() => {
                  setPendingImg(null);
                  setCurrentImgUrl(null);
                }}
                aspectClass="aspect-square"
              />

              <div className="pt-3 border-t border-ff-border flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] px-5 rounded-xl border border-ff-border bg-ff-bg text-sm font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-xl bg-ff-vino text-ff-bg text-sm font-semibold hover:bg-ff-burdeos disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingExtra ? 'Guardar extra' : 'Crear extra'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
