import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { ProductCard } from '../components/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import { Search, Filter, Grid, List, X, Sparkles } from 'lucide-react';

interface CatalogPageProps {
  onRequestQuote: (productName: string) => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({ onRequestQuote }) => {
  const { t } = useLanguage();
  const { products, categories: dynamicCategories, brands: dynamicBrands } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const brandQuery = searchParams.get('brand') || 'all';
  const categoryQuery = searchParams.get('category') || 'all';

  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Compute category counts dynamically
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    for (const cat of dynamicCategories) {
      counts[cat.id] = products.filter(
        (p) => p.category.toLowerCase() === cat.id.toLowerCase() || p.category === cat.id
      ).length;
    }
    return counts;
  }, [products, dynamicCategories]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Search filter
      const matchSearch =
        search.trim() === '' ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.brand.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase()) ||
        p.categoryLabel.toLowerCase().includes(search.toLowerCase());

      // Brand filter
      const matchBrand =
        brandQuery === 'all' || p.brand.toLowerCase() === brandQuery.toLowerCase();

      // Category filter
      const matchCategory =
        categoryQuery === 'all' || p.category.toLowerCase() === categoryQuery.toLowerCase();

      return matchSearch && matchBrand && matchCategory;
    });
  }, [products, search, brandQuery, categoryQuery]);

  const setCategoryFilter = (cat: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (cat === 'all') newParams.delete('category');
    else newParams.set('category', cat);
    setSearchParams(newParams);
  };

  const setBrandFilter = (brand: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (brand === 'all') newParams.delete('brand');
    else newParams.set('brand', brand);
    setSearchParams(newParams);
  };

  // Dynamic category tabs
  const categoriesList = useMemo(() => {
    return [
      { id: 'all', label: t('filter_all'), count: categoryCounts.all || products.length },
      ...dynamicCategories.map((c) => ({
        id: c.id,
        label: c.badge || c.label,
        count: categoryCounts[c.id] || 0,
      })),
    ];
  }, [dynamicCategories, categoryCounts, products.length, t]);

  // Unique brands list
  const uniqueBrands = useMemo(() => {
    const brandMap = new Map<string, string>();
    dynamicBrands.forEach((b) => brandMap.set(b.id, b.name));
    products.forEach((p) => {
      if (p.brand && !brandMap.has(p.brand)) {
        brandMap.set(p.brand, p.brandLabel || p.brand);
      }
    });
    return Array.from(brandMap.entries()).map(([id, label]) => ({ id, label }));
  }, [dynamicBrands, products]);

  return (
    <div className="min-h-screen bg-zinc-50 pt-28 pb-24 px-4 sm:px-8">
      <div className="max-w-[1400px] mx-auto space-y-8">
        
        {/* Compact, Clean Page Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-zinc-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="text-[#FF6600] font-bold uppercase tracking-wider text-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('catalog_tag')}</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-black uppercase font-['Space_Grotesk'] text-zinc-900 tracking-tight">
              {t('catalog_title')}
            </h1>
            <p className="text-zinc-500 text-xs sm:text-sm max-w-xl">
              {t('catalog_sub')}
            </p>
          </div>

          {/* Quick Search in header */}
          <div className="flex items-center gap-3 w-full md:w-80">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={t('search_placeholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-zinc-100 border border-zinc-200 rounded-full pl-10 pr-9 py-2.5 text-xs text-zinc-900 focus:outline-none focus:border-[#FF6600] transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Grid / List switch */}
            <div className="hidden sm:flex items-center border border-zinc-200 rounded-full p-1 bg-zinc-100">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-full transition-all ${
                  viewMode === 'grid' ? 'bg-white shadow text-zinc-900' : 'text-zinc-400 hover:text-zinc-700'
                }`}
                title="Vue Grille"
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-full transition-all ${
                  viewMode === 'list' ? 'bg-white shadow text-zinc-900' : 'text-zinc-400 hover:text-zinc-700'
                }`}
                title="Vue Liste"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Navigation Bar (Single Segmented Control) */}
        <div className="bg-white rounded-2xl p-2 border border-zinc-200/80 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categoriesList.map((c) => {
              const isActive = categoryQuery === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setCategoryFilter(c.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? 'bg-zinc-900 text-white shadow-sm'
                      : 'text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  <span>{c.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-[#FF6600] text-white' : 'bg-zinc-200 text-zinc-600'
                    }`}
                  >
                    {c.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Secondary Brand Filter (Compact dropdown / clean selector) */}
          <div className="flex items-center gap-2 px-2 self-end sm:self-auto">
            <span className="text-[11px] font-bold uppercase text-zinc-400">Marque:</span>
            <select
              value={brandQuery}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="bg-zinc-100 border border-zinc-200 text-zinc-800 text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#FF6600]"
            >
              <option value="all">Toutes les marques</option>
              {uniqueBrands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Filter Summary & Active State indicator */}
        {(search || categoryQuery !== 'all' || brandQuery !== 'all') && (
          <div className="flex items-center justify-between text-xs text-zinc-600 bg-zinc-100 px-4 py-2.5 rounded-xl border border-zinc-200">
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-[#FF6600]" />
              <span>
                {filteredProducts.length} résultat{filteredProducts.length > 1 ? 's' : ''} trouvé{filteredProducts.length > 1 ? 's' : ''}
              </span>
            </div>
            <button
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
                setBrandFilter('all');
              }}
              className="text-[#FF6600] font-bold hover:underline flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Réinitialiser les filtres</span>
            </button>
          </div>
        )}

        {/* Products Display */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-zinc-200 space-y-4">
            <h3 className="text-xl font-black uppercase font-['Space_Grotesk'] text-zinc-800">
              {t('no_products_title')}
            </h3>
            <p className="text-zinc-500 text-xs">
              {t('no_products_sub')}
            </p>
            <button
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
                setBrandFilter('all');
              }}
              className="bg-[#FF6600] text-white px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider"
            >
              {t('reset_filters')}
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onRequestQuote={onRequestQuote}
              />
            ))}
          </div>
        ) : (
          /* List Mode */
          <div className="space-y-4">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl p-5 border border-zinc-200/80 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-center gap-6"
              >
                <div className="w-full md:w-40 aspect-square rounded-xl bg-zinc-100 overflow-hidden shrink-0">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-zinc-900 text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded">
                      {p.brand}
                    </span>
                    <span className="text-xs font-bold text-[#FF6600] uppercase">
                      {p.categoryLabel}
                    </span>
                  </div>
                  <h3 className="text-xl font-black uppercase font-['Space_Grotesk'] text-zinc-900">
                    {p.name}
                  </h3>
                  <p className="text-zinc-600 text-xs leading-relaxed max-w-2xl">
                    {p.description}
                  </p>
                </div>

                <div className="flex md:flex-col items-center gap-2 w-full md:w-auto shrink-0">
                  <a
                    href={`#/product/${p.id}`}
                    className="bg-zinc-900 hover:bg-zinc-800 text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider w-full md:w-36 text-center"
                  >
                    Fiche détaillée
                  </a>
                  <button
                    onClick={() => onRequestQuote(p.name)}
                    className="border border-[#FF6600] text-[#FF6600] hover:bg-[#FF6600] hover:text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all w-full md:w-36 text-center cursor-pointer"
                  >
                    {t('btn_quote_short')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
