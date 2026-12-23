import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Save } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import type { CompressedImageResult } from '../../utils/imageCompressor';
import { WebpImageUploader } from './WebpImageUploader';

export function SiteConfigTab() {
  const { config, uploadImageFile, deleteStorageUrls, updateSitioConfig } =
    useCatalog();

  const [bannerTexto, setBannerTexto] = useState(config.banner_superior_texto);
  const [heroTitulo, setHeroTitulo] = useState(config.hero_titulo);
  const [heroSubtitulo, setHeroSubtitulo] = useState(config.hero_subtitulo);
  const [heroImagenUrl, setHeroImagenUrl] = useState<string | null>(
    config.hero_imagen_url
  );
  const [pendingHeroImage, setPendingHeroImage] =
    useState<CompressedImageResult | null>(null);
  const [whatsappNumero, setWhatsappNumero] = useState(config.whatsapp_numero);
  const [instagramHandle, setInstagramHandle] = useState(
    config.instagram_handle
  );
  const [direccionTexto, setDireccionTexto] = useState(config.direccion_texto);
  const [mapaUrl, setMapaUrl] = useState(config.mapa_url);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setBannerTexto(config.banner_superior_texto);
    setHeroTitulo(config.hero_titulo);
    setHeroSubtitulo(config.hero_subtitulo);
    setHeroImagenUrl(config.hero_imagen_url);
    setWhatsappNumero(config.whatsapp_numero);
    setInstagramHandle(config.instagram_handle);
    setDireccionTexto(config.direccion_texto);
    setMapaUrl(config.mapa_url);
  }, [config]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedNotice(null);

    try {
      let finalHeroUrl = heroImagenUrl || '/demo/hero-floral.jpg';
      const oldHeroUrl = config.hero_imagen_url;

      if (pendingHeroImage) {
        finalHeroUrl = await uploadImageFile(pendingHeroImage.file, 'sitio');
        if (oldHeroUrl && oldHeroUrl !== finalHeroUrl) {
          await deleteStorageUrls([oldHeroUrl]);
        }
      }

      await updateSitioConfig({
        banner_superior_texto: bannerTexto.trim(),
        hero_titulo: heroTitulo.trim(),
        hero_subtitulo: heroSubtitulo.trim(),
        hero_imagen_url: finalHeroUrl,
        whatsapp_numero: whatsappNumero.trim(),
        instagram_handle: instagramHandle.trim().replace(/^@/, ''),
        direccion_texto: direccionTexto.trim(),
        mapa_url: mapaUrl.trim(),
      });

      setPendingHeroImage(null);
      setSavedNotice('Configuración de portada y contacto guardada correctamente.');
      window.setTimeout(() => setSavedNotice(null), 4000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar la configuración.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-ff-surface border border-ff-border p-5 sm:p-7 shadow-ff-soft space-y-6 max-w-3xl"
    >
      <div>
        <h2 className="font-serif text-2xl font-medium text-ff-text">
          Portada y Configuración del Sitio
        </h2>
        <p className="text-xs text-ff-muted mt-1">
          Personaliza la franja superior, el hero editorial, los datos de WhatsApp y la dirección de Flower Flower.
        </p>
      </div>

      {savedNotice && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-ff-blush border border-ff-cereza/35 px-4 py-3 text-sm font-medium text-ff-cereza flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="cfg-banner"
            className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
          >
            Texto de franja superior
          </label>
          <input
            id="cfg-banner"
            type="text"
            value={bannerTexto}
            onChange={(e) => setBannerTexto(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cfg-hero-title"
            className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
          >
            Título principal del Hero
          </label>
          <input
            id="cfg-hero-title"
            type="text"
            value={heroTitulo}
            onChange={(e) => setHeroTitulo(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm font-serif focus:outline-none focus:border-ff-vino"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cfg-hero-sub"
            className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
          >
            Subtítulo del Hero
          </label>
          <textarea
            id="cfg-hero-sub"
            rows={3}
            value={heroSubtitulo}
            onChange={(e) => setHeroSubtitulo(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
          />
        </div>

        <WebpImageUploader
          label="Imagen protagonista del Hero (.webp)"
          helperText="Foto vertical destacada en el marco en arco del Hero (se optimiza automáticamente a .webp)."
          currentUrl={heroImagenUrl}
          pendingResult={pendingHeroImage}
          onCompressed={(res) => setPendingHeroImage(res)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-ff-border">
          <div className="space-y-1.5">
            <label
              htmlFor="cfg-wa"
              className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
            >
              Número de WhatsApp (con código país)
            </label>
            <input
              id="cfg-wa"
              type="text"
              value={whatsappNumero}
              onChange={(e) => setWhatsappNumero(e.target.value)}
              placeholder="593981923212"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cfg-ig"
              className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
            >
              Usuario de Instagram
            </label>
            <input
              id="cfg-ig"
              type="text"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              placeholder="flowerflower.ec"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cfg-dir"
            className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
          >
            Dirección del local
          </label>
          <input
            id="cfg-dir"
            type="text"
            value={direccionTexto}
            onChange={(e) => setDireccionTexto(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cfg-map"
            className="text-xs font-bold uppercase tracking-[0.14em] text-ff-text"
          >
            Enlace de Google Maps
          </label>
          <input
            id="cfg-map"
            type="url"
            value={mapaUrl}
            onChange={(e) => setMapaUrl(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-ff-border bg-ff-bg/60 text-sm focus:outline-none focus:border-ff-vino"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-ff-border flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-2xl bg-ff-vino text-ff-bg text-sm font-semibold hover:bg-ff-burdeos disabled:opacity-50 transition-colors"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Guardar configuración
            </>
          )}
        </button>
      </div>
    </form>
  );
}
