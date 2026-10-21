import React, { useState, useMemo } from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { BrandItem, CategoryItem } from '../../types';
import {
  Tag,
  Layers,
  Plus,
  Trash2,
  Edit3,
  Search,
  Check,
  X,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  Package,
  Globe,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';

export const AdminBrandsCategoriesTab: React.FC = () => {
  const {
    products,
    brands,
    addBrand,
    updateBrand,
    removeBrand,
    categories,
    addCategory,
    updateCategory,
    removeCategory,
    resetToDefaultBrandsAndCategories,
  } = useCatalog();

  const [activeSection, setActiveSection] = useState<'brands' | 'categories'>('brands');
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Brand Modals
  const [isAddBrandOpen, setIsAddBrandOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<BrandItem | null>(null);
  const [brandForm, setBrandForm] = useState({ id: '', name: '', countryOrNote: '', description: '' });

  // Category Modals
  const [isAddCatOpen, setIsAddCatOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [catForm, setCatForm] = useState({ id: '', label: '', badge: '', description: '' });

  // Delete Modals
  const [brandToDelete, setBrandToDelete] = useState<BrandItem | null>(null);
  const [brandReplacementId, setBrandReplacementId] = useState<string>('');

  const [catToDelete, setCatToDelete] = useState<CategoryItem | null>(null);
  const [catReplacementId, setCatReplacementId] = useState<string>('');

  // Reset confirmation
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const showNotify = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  // Product Counts
  const brandProductCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of brands) {
      counts[b.id] = products.filter(
        (p) => p.brand.toLowerCase() === b.id.toLowerCase() || p.brand === b.name
      ).length;
    }
    return counts;
  }, [brands, products]);

  const categoryProductCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of categories) {
      counts[c.id] = products.filter(
        (p) => p.category.toLowerCase() === c.id.toLowerCase() || p.category === c.id
      ).length;
    }
    return counts;
  }, [categories, products]);

  // Filtered lists
  const filteredBrands = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return brands;
    return brands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        (b.countryOrNote && b.countryOrNote.toLowerCase().includes(q)) ||
        (b.description && b.description.toLowerCase().includes(q))
    );
  }, [brands, searchQuery]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.badge && c.badge.toLowerCase().includes(q)) ||
        (c.description && c.description.toLowerCase().includes(q))
    );
  }, [categories, searchQuery]);

  // Handlers for Brands
  const handleOpenAddBrand = () => {
    setBrandForm({ id: '', name: '', countryOrNote: '', description: '' });
    setIsAddBrandOpen(true);
  };

  const handleOpenEditBrand = (brand: BrandItem) => {
    setEditingBrand(brand);
    setBrandForm({
      id: brand.id,
      name: brand.name,
      countryOrNote: brand.countryOrNote || '',
      description: brand.description || '',
    });
  };

  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandForm.name.trim()) {
      showNotify('error', 'Le nom de la marque est requis.');
      return;
    }

    if (editingBrand) {
      updateBrand(editingBrand.id, {
        name: brandForm.name.trim(),
        countryOrNote: brandForm.countryOrNote.trim(),
        description: brandForm.description.trim(),
      });
      showNotify('success', `Marque "${brandForm.name.trim()}" mise à jour avec succès.`);
      setEditingBrand(null);
    } else {
      const res = addBrand({
        id: brandForm.id.trim() || undefined,
        name: brandForm.name.trim(),
        countryOrNote: brandForm.countryOrNote.trim(),
        description: brandForm.description.trim(),
      });
      if (res.success) {
        showNotify('success', `Nouvelle marque "${brandForm.name.trim()}" ajoutée.`);
        setIsAddBrandOpen(false);
      } else {
        showNotify('error', res.message || 'Erreur lors de l\'ajout de la marque.');
      }
    }
  };

  const handleDeleteBrand = () => {
    if (!brandToDelete) return;
    const res = removeBrand(brandToDelete.id, brandReplacementId || undefined);
    if (res.success) {
      showNotify('success', `Marque "${brandToDelete.name}" supprimée du catalogue.`);
      setBrandToDelete(null);
      setBrandReplacementId('');
    } else {
      showNotify('error', res.message || 'Impossible de supprimer cette marque.');
    }
  };

  // Handlers for Categories
  const handleOpenAddCategory = () => {
    setCatForm({ id: '', label: '', badge: '', description: '' });
    setIsAddCatOpen(true);
  };

  const handleOpenEditCategory = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setCatForm({
      id: cat.id,
      label: cat.label,
      badge: cat.badge || '',
      description: cat.description || '',
    });
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.label.trim()) {
      showNotify('error', 'L\'intitulé de la catégorie est requis.');
      return;
    }

    if (editingCategory) {
      updateCategory(editingCategory.id, {
        label: catForm.label.trim(),
        badge: catForm.badge.trim() || catForm.label.trim(),
        description: catForm.description.trim(),
      });
      showNotify('success', `Catégorie "${catForm.label.trim()}" mise à jour.`);
      setEditingCategory(null);
    } else {
      const res = addCategory({
        id: catForm.id.trim() || undefined,
        label: catForm.label.trim(),
        badge: catForm.badge.trim() || undefined,
        description: catForm.description.trim(),
      });
      if (res.success) {
        showNotify('success', `Nouvelle catégorie "${catForm.label.trim()}" créée avec succès.`);
        setIsAddCatOpen(false);
      } else {
        showNotify('error', res.message || 'Erreur lors de l\'ajout de la catégorie.');
      }
    }
  };

  const handleDeleteCategory = () => {
    if (!catToDelete) return;
    const res = removeCategory(catToDelete.id, catReplacementId || undefined);
    if (res.success) {
      showNotify('success', `Catégorie "${catToDelete.label}" supprimée.`);
      setCatToDelete(null);
      setCatReplacementId('');
    } else {
      showNotify('error', res.message || 'Impossible de supprimer cette catégorie.');
    }
  };

  const handleResetDefaults = () => {
    resetToDefaultBrandsAndCategories();
    setIsResetConfirmOpen(false);
    showNotify('info', 'Les marques et catégories ont été réinitialisées aux valeurs constructeur d\'usine.');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Notifications banner */}
      {notification && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-bold border transition-all ${
            notification.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
              : notification.type === 'error'
              ? 'bg-red-500/15 border-red-500/30 text-red-400'
              : 'bg-blue-500/15 border-blue-500/30 text-blue-400'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-zinc-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Header Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#FF6600] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                <span>Taxonomie & Organisation du Catalogue</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black uppercase font-['Space_Grotesk'] text-white">
              Gestion des Marques & Catégories
            </h2>
            <p className="text-xs text-zinc-400 max-w-2xl">
              Ajoutez ou supprimez les constructeurs partenaires et les catégories d'équipements. Les modifications s'appliquent en direct sur les filtres du catalogue public et dans les formulaires d'ajout de matériel.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <div className="bg-zinc-800/80 border border-zinc-700/60 rounded-2xl px-4 py-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FF6600]/15 text-[#FF6600] flex items-center justify-center font-bold">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-400 block">Marques Actives</span>
                <span className="text-base font-black text-white">{brands.length}</span>
              </div>
            </div>

            <div className="bg-zinc-800/80 border border-zinc-700/60 rounded-2xl px-4 py-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-400 block">Catégories</span>
                <span className="text-base font-black text-white">{categories.length}</span>
              </div>
            </div>

            <button
              onClick={() => setIsResetConfirmOpen(true)}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-3.5 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
              title="Réinitialiser les marques et catégories d'usine"
            >
              <RefreshCw className="w-3.5 h-3.5 text-zinc-400" />
              <span className="hidden sm:inline">Défauts Usine</span>
            </button>
          </div>
        </div>

        {/* Navigation & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-zinc-800">
          
          {/* Section Segmented Switcher */}
          <div className="flex items-center bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800 w-fit">
            <button
              onClick={() => setActiveSection('brands')}
              className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                activeSection === 'brands'
                  ? 'bg-[#FF6600] text-white shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Marques ({brands.length})</span>
            </button>

            <button
              onClick={() => setActiveSection('categories')}
              className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                activeSection === 'categories'
                  ? 'bg-[#FF6600] text-white shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Catégories ({categories.length})</span>
            </button>
          </div>

          {/* Search + Action Button */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={`Rechercher ${activeSection === 'brands' ? 'une marque...' : 'une catégorie...'}`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl pl-10 pr-9 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF6600] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {activeSection === 'brands' ? (
              <button
                onClick={handleOpenAddBrand}
                className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shrink-0 transition-all shadow-lg shadow-[#FF6600]/20 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter Marque</span>
              </button>
            ) : (
              <button
                onClick={handleOpenAddCategory}
                className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shrink-0 transition-all shadow-lg shadow-[#FF6600]/20 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter Catégorie</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SECTION 1: BRANDS LIST */}
      {/* ===================================================================== */}
      {activeSection === 'brands' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-zinc-400 px-1">
            <span>{filteredBrands.length} marque(s) affichée(s)</span>
            <span className="text-[11px] text-zinc-500 italic">
              Les marques avec des équipements liés exigent une réassignation lors de la suppression.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBrands.map((b) => {
              const productCount = brandProductCounts[b.id] || 0;

              return (
                <div
                  key={b.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 hover:border-zinc-700 transition-all space-y-4 flex flex-col justify-between group shadow-sm hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-zinc-800 text-[#FF6600] flex items-center justify-center font-bold text-sm border border-zinc-700/50 shrink-0">
                        {b.name.charAt(0).toUpperCase()}
                      </div>
                      
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                            productCount > 0
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                          }`}
                        >
                          {productCount} Équipement{productCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-black uppercase font-['Space_Grotesk'] text-white group-hover:text-[#FF6600] transition-colors">
                        {b.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] font-mono text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded-lg border border-zinc-800">
                          id: {b.id}
                        </span>
                        {b.countryOrNote && (
                          <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                            <Globe className="w-3 h-3 text-[#FF6600]" />
                            <span>{b.countryOrNote}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {b.description && (
                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                        {b.description}
                      </p>
                    )}
                  </div>

                  {/* Actions bar */}
                  <div className="flex items-center justify-between pt-3 border-t border-zinc-800/80 gap-2">
                    <button
                      onClick={() => handleOpenEditBrand(b)}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#FF6600]" />
                      <span>Modifier</span>
                    </button>

                    <button
                      onClick={() => {
                        setBrandToDelete(b);
                        const otherBrands = brands.filter((item) => item.id !== b.id);
                        setBrandReplacementId(otherBrands[0]?.id || '');
                      }}
                      className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredBrands.length === 0 && (
              <div className="col-span-full bg-zinc-900 border border-dashed border-zinc-800 rounded-3xl p-12 text-center space-y-3">
                <Tag className="w-8 h-8 text-zinc-600 mx-auto" />
                <h4 className="text-sm font-bold text-zinc-300">Aucune marque trouvée</h4>
                <p className="text-xs text-zinc-500">
                  {searchQuery ? 'Aucun résultat ne correspond à votre recherche.' : 'Aucune marque n\'est encore enregistrée.'}
                </p>
                <button
                  onClick={handleOpenAddBrand}
                  className="bg-[#FF6600] text-white px-4 py-2 rounded-xl text-xs font-bold uppercase inline-flex items-center gap-1.5 mt-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter une marque</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 2: CATEGORIES LIST */}
      {/* ===================================================================== */}
      {activeSection === 'categories' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-zinc-400 px-1">
            <span>{filteredCategories.length} catégorie(s) affichée(s)</span>
            <span className="text-[11px] text-zinc-500 italic">
              Ces catégories définissent les onglets principaux du catalogue public.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCategories.map((c) => {
              const productCount = categoryProductCounts[c.id] || 0;

              return (
                <div
                  key={c.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 hover:border-zinc-700 transition-all space-y-4 flex flex-col justify-between group shadow-sm hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/20 shrink-0">
                        <Layers className="w-5 h-5" />
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                            productCount > 0
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                              : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                          }`}
                        >
                          {productCount} Équipement{productCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-black uppercase font-['Space_Grotesk'] text-white group-hover:text-[#FF6600] transition-colors leading-snug">
                        {c.label}
                      </h3>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className="text-[11px] font-mono text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded-lg border border-zinc-800">
                          slug: {c.id}
                        </span>
                        {c.badge && (
                          <span className="text-[11px] font-bold text-[#FF6600] bg-[#FF6600]/10 px-2 py-0.5 rounded-lg border border-[#FF6600]/20">
                            Badge: {c.badge}
                          </span>
                        )}
                      </div>
                    </div>

                    {c.description && (
                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                        {c.description}
                      </p>
                    )}
                  </div>

                  {/* Actions bar */}
                  <div className="flex items-center justify-between pt-3 border-t border-zinc-800/80 gap-2">
                    <button
                      onClick={() => handleOpenEditCategory(c)}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#FF6600]" />
                      <span>Modifier</span>
                    </button>

                    <button
                      onClick={() => {
                        setCatToDelete(c);
                        const otherCats = categories.filter((item) => item.id !== c.id);
                        setCatReplacementId(otherCats[0]?.id || '');
                      }}
                      className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredCategories.length === 0 && (
              <div className="col-span-full bg-zinc-900 border border-dashed border-zinc-800 rounded-3xl p-12 text-center space-y-3">
                <Layers className="w-8 h-8 text-zinc-600 mx-auto" />
                <h4 className="text-sm font-bold text-zinc-300">Aucune catégorie trouvée</h4>
                <p className="text-xs text-zinc-500">
                  {searchQuery ? 'Aucun résultat ne correspond à votre filtre.' : 'Aucune catégorie configurée.'}
                </p>
                <button
                  onClick={handleOpenAddCategory}
                  className="bg-[#FF6600] text-white px-4 py-2 rounded-xl text-xs font-bold uppercase inline-flex items-center gap-1.5 mt-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter une catégorie</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: ADD / EDIT BRAND */}
      {/* ===================================================================== */}
      {(isAddBrandOpen || editingBrand) && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg p-6 sm:p-8 space-y-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FF6600]/15 text-[#FF6600] flex items-center justify-center">
                  <Tag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black uppercase font-['Space_Grotesk'] text-white">
                    {editingBrand ? 'Modifier la Marque' : 'Ajouter une Marque'}
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Constructeur ou fabricant d'équipements dentaires
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsAddBrandOpen(false);
                  setEditingBrand(null);
                }}
                className="text-zinc-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBrand} className="space-y-4">
              {!editingBrand && (
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                    Identifiant / Code (optionnel, auto-généré si vide)
                  </label>
                  <input
                    type="text"
                    value={brandForm.id}
                    onChange={(e) => setBrandForm({ ...brandForm, id: e.target.value })}
                    placeholder="Ex: Aidite, Upcera, Roland..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FF6600]"
                  />
                  <span className="text-[10px] text-zinc-500">
                    Identifiant court utilisé en base de données.
                  </span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Nom Commercial Complet *
                </label>
                <input
                  type="text"
                  required
                  value={brandForm.name}
                  onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
                  placeholder="Ex: Aidite Dental Technology"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FF6600]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Pays d'origine ou Note de spécialité
                </label>
                <input
                  type="text"
                  value={brandForm.countryOrNote}
                  onChange={(e) => setBrandForm({ ...brandForm, countryOrNote: e.target.value })}
                  placeholder="Ex: Chine, Japon, Allemagne, Imagerie 3D..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FF6600]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Description ou Accord de distribution
                </label>
                <textarea
                  rows={3}
                  value={brandForm.description}
                  onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })}
                  placeholder="Ex: Partenaire officiel certifié pour la distribution en Algérie..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FF6600]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddBrandOpen(false);
                    setEditingBrand(null);
                  }}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-[#FF6600]/25 transition-all cursor-pointer"
                >
                  {editingBrand ? 'Enregistrer les modifications' : 'Ajouter la marque'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: ADD / EDIT CATEGORY */}
      {/* ===================================================================== */}
      {(isAddCatOpen || editingCategory) && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg p-6 sm:p-8 space-y-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black uppercase font-['Space_Grotesk'] text-white">
                    {editingCategory ? 'Modifier la Catégorie' : 'Ajouter une Catégorie'}
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Structure de classification des matériels dentaires
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsAddCatOpen(false);
                  setEditingCategory(null);
                }}
                className="text-zinc-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              {!editingCategory && (
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                    Slug / Identifiant URL (optionnel, auto-généré si vide)
                  </label>
                  <input
                    type="text"
                    value={catForm.id}
                    onChange={(e) => setCatForm({ ...catForm, id: e.target.value })}
                    placeholder="Ex: scanners, lasers, cadcam, hygiene..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FF6600]"
                  />
                  <span className="text-[10px] text-zinc-500">
                    Exemple dans l'URL : /catalog?category=lasers
                  </span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Intitulé Complet de la Catégorie *
                </label>
                <input
                  type="text"
                  required
                  value={catForm.label}
                  onChange={(e) => setCatForm({ ...catForm, label: e.target.value })}
                  placeholder="Ex: Lasers Dentaires & Chirurgie"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FF6600]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Badge Court pour Filtres & Cartes
                </label>
                <input
                  type="text"
                  value={catForm.badge}
                  onChange={(e) => setCatForm({ ...catForm, badge: e.target.value })}
                  placeholder="Ex: Lasers Dentaires"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FF6600]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Description Sommaire
                </label>
                <textarea
                  rows={3}
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  placeholder="Ex: Équipements laser pour découpe tissulaire et photothérapie..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#FF6600]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddCatOpen(false);
                    setEditingCategory(null);
                  }}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-[#FF6600]/25 transition-all cursor-pointer"
                >
                  {editingCategory ? 'Enregistrer les modifications' : 'Ajouter la catégorie'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: DELETE BRAND CONFIRMATION (WITH SMART REASSIGNMENT) */}
      {/* ===================================================================== */}
      {brandToDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-red-500/30 rounded-3xl w-full max-w-md p-6 sm:p-8 space-y-5 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 text-red-400 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-black uppercase font-['Space_Grotesk'] text-white">
                Supprimer la marque "{brandToDelete.name}" ?
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Cette action supprimera définitivement cette marque des listes de filtres.
              </p>
            </div>

            {brandProductCounts[brandToDelete.id] > 0 ? (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-3">
                <div className="flex items-start gap-2.5 text-xs text-amber-300 font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Attention : {brandProductCounts[brandToDelete.id]} équipement(s) utilisent actuellement cette marque !
                  </span>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-zinc-300 block uppercase">
                    Choisir une marque de remplacement :
                  </label>
                  <select
                    value={brandReplacementId}
                    onChange={(e) => setBrandReplacementId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6600]"
                  >
                    {brands
                      .filter((b) => b.id !== brandToDelete.id)
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.id})
                        </option>
                      ))}
                  </select>
                  <span className="text-[10px] text-zinc-400 block pt-1">
                    Tous les équipements associés recevront automatiquement cette marque de remplacement.
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl font-bold flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>Aucun équipement n'utilise cette marque. La suppression est sans risque.</span>
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setBrandToDelete(null)}
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleDeleteBrand}
                className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-red-500/20 transition-all cursor-pointer"
              >
                Confirmer la Suppression
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: DELETE CATEGORY CONFIRMATION (WITH SMART REASSIGNMENT) */}
      {/* ===================================================================== */}
      {catToDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-red-500/30 rounded-3xl w-full max-w-md p-6 sm:p-8 space-y-5 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 text-red-400 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-black uppercase font-['Space_Grotesk'] text-white">
                Supprimer la catégorie "{catToDelete.label}" ?
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Cette catégorie ne sera plus disponible dans les filtres du catalogue public.
              </p>
            </div>

            {categoryProductCounts[catToDelete.id] > 0 ? (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-3">
                <div className="flex items-start gap-2.5 text-xs text-amber-300 font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Attention : {categoryProductCounts[catToDelete.id]} équipement(s) sont classés dans cette catégorie !
                  </span>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-zinc-300 block uppercase">
                    Choisir une catégorie de reclassement :
                  </label>
                  <select
                    value={catReplacementId}
                    onChange={(e) => setCatReplacementId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6600]"
                  >
                    {categories
                      .filter((c) => c.id !== catToDelete.id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label} ({c.id})
                        </option>
                      ))}
                  </select>
                  <span className="text-[10px] text-zinc-400 block pt-1">
                    Les équipements seront automatiquement réassignés à cette catégorie.
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl font-bold flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>Aucun équipement n'est classé dans cette catégorie. La suppression est sans risque.</span>
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setCatToDelete(null)}
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleDeleteCategory}
                className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-red-500/20 transition-all cursor-pointer"
              >
                Confirmer la Suppression
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL: RESET DEFAULTS CONFIRMATION */}
      {/* ===================================================================== */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-md p-6 sm:p-8 space-y-5 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <RefreshCw className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-black uppercase font-['Space_Grotesk'] text-white">
                Rétablir les marques et catégories d'usine ?
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Cette opération réinitialisera la liste des constructeurs et catégories aux valeurs initiales d'ADN Dental. Vos équipements existants ne seront pas supprimés.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="bg-amber-500 hover:bg-amber-600 text-black px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
              >
                Rétablir les Défauts
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
