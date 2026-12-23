import { useEffect, useMemo, useRef, useState } from 'react';
import { CatalogSection, type SortOption } from '../components/CatalogSection';
import { CategoryShowcase } from '../components/CategoryShowcase';
import { EditorialGallerySection } from '../components/EditorialGallerySection';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { HeroEditorial } from '../components/HeroEditorial';
import { LocationSection } from '../components/LocationSection';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { PromoSection } from '../components/PromoSection';
import { TopBar } from '../components/TopBar';
import { useCatalog } from '../context/CatalogContext';
import type { Producto } from '../types/catalog';
import { normalizeSkuCode } from '../utils/sku';

export function StorefrontPage() {
  const { categorias, productos, config } = useCatalog();

  const [activeCategoryId, setActiveCategoryId] = useState<
    string | 'all' | 'ofertas'
  >('all');
  const [activeFlowerType, setActiveFlowerType] = useState<string>('Todas');
  const [minBudget, setMinBudget] = useState<string>('');
  const [maxBudget, setMaxBudget] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('destacados');
  const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);
  const handledDeepLinkRef = useRef<string | null>(null);

  // Support direct hash navigation (e.g. /#catalogo, /#ofertas, /#ubicacion)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hash) return;
    const id = window.location.hash.slice(1);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, []);

  // Deep-link support: opening `/?ramo=BOQ-001` opens that bouquet's modal automatically
  useEffect(() => {
    if (typeof window === 'undefined' || productos.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const ramoParam = params.get('ramo');
    if (!ramoParam) return;

    const normalized = normalizeSkuCode(ramoParam);
    if (!normalized || handledDeepLinkRef.current === normalized) return;

    const match = productos.find(
      (p) => normalizeSkuCode(p.codigo) === normalized
    );
    if (match) {
      handledDeepLinkRef.current = normalized;
      setSelectedProduct(match);
    }
  }, [productos]);

  const handleCloseModal = () => {
    setSelectedProduct(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.has('ramo')) {
        url.searchParams.delete('ramo');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    }
  };

  const spotlightProduct = useMemo(
    () =>
      productos.find(
        (p) =>
          p.estado === 'disponible' &&
          (p.etiqueta === 'Top' || p.etiqueta === 'Destacado')
      ) ??
      productos[0] ??
      null,
    [productos]
  );

  const selectedProductCategory = useMemo(
    () =>
      categorias.find((c) => c.id === selectedProduct?.categoria_id) ?? null,
    [categorias, selectedProduct]
  );

  const handleExploreCatalog = () => {
    document.getElementById('catalogo')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const handleSelectBudgetPreset = (min: string, max: string) => {
    setMinBudget(min);
    setMaxBudget(max);
    setActiveCategoryId('all');
    setActiveFlowerType('Todas');
  };

  const handleViewAllOffers = () => {
    setActiveCategoryId('ofertas');
    setActiveFlowerType('Todas');
    setMinBudget('');
    setMaxBudget('');
    document.getElementById('catalogo')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-ff-bg text-ff-text">
      <TopBar bannerText={config.banner_superior_texto} />

      <Header
        categorias={categorias}
        productos={productos}
        config={config}
        activeCategoryId={activeCategoryId}
        onSelectCategory={(id) => {
          setActiveCategoryId(id);
          setActiveFlowerType('Todas');
        }}
        onSelectBudgetPreset={handleSelectBudgetPreset}
        onJumpToFilters={handleExploreCatalog}
        onSelectFeaturedProduct={setSelectedProduct}
      />

      <main className="flex-1">
        <HeroEditorial
          config={config}
          spotlightProduct={spotlightProduct}
          onExploreCatalog={handleExploreCatalog}
          onOpenSpotlight={setSelectedProduct}
        />

        <CategoryShowcase
          categorias={categorias}
          productos={productos}
          activeCategoryId={activeCategoryId}
          onSelectCategory={(catId) => {
            setActiveCategoryId(catId);
            setActiveFlowerType('Todas');
          }}
        />

        <CatalogSection
          categorias={categorias}
          productos={productos}
          whatsappNumber={config.whatsapp_numero}
          minBudget={minBudget}
          maxBudget={maxBudget}
          onBudgetChange={(min, max) => {
            setMinBudget(min);
            setMaxBudget(max);
          }}
          activeCategoryId={activeCategoryId}
          onCategoryChange={setActiveCategoryId}
          activeFlowerType={activeFlowerType}
          onFlowerTypeChange={setActiveFlowerType}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          onSelectProduct={setSelectedProduct}
        />

        <EditorialGallerySection
          productos={productos}
          categorias={categorias}
          whatsappNumber={config.whatsapp_numero}
          onSelectProduct={setSelectedProduct}
        />

        <PromoSection
          productos={productos}
          categorias={categorias}
          whatsappNumber={config.whatsapp_numero}
          onSelectProduct={setSelectedProduct}
          onViewAllOffers={handleViewAllOffers}
        />

        <LocationSection config={config} />
      </main>

      <Footer
        categorias={categorias}
        config={config}
        onSelectCategory={(id) => {
          setActiveCategoryId(id);
          setActiveFlowerType('Todas');
        }}
      />

      <ProductDetailModal
        producto={selectedProduct}
        categoria={selectedProductCategory}
        whatsappNumber={config.whatsapp_numero}
        onClose={handleCloseModal}
      />
    </div>
  );
}
