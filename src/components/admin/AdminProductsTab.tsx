import React, { useState, useRef, useMemo } from 'react';
import { useCatalog, compressImageFile } from '../../context/CatalogContext';
import { Product, ProductSpec, StockStatus } from '../../types';
import {
  Plus,
  Trash2,
  Edit3,
  Copy,
  Search,
  Eye,
  Check,
  X,
  Star,
  SlidersHorizontal,
  UploadCloud,
  Layers,
  LayoutGrid,
  List,
  CheckSquare,
  Square,
  AlertCircle,
  FileCode2,
  Download,
  Info,
  ShieldCheck,
  FileText,
  Video,
  Sparkles,
  Tag,
  Stethoscope,
  Wrench,
  BookOpen,
  Globe
} from 'lucide-react';

const PRESET_IMAGES = [
  {
    name: 'Autoclave Médical Classe B',
    url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Scanneur & Salle Clinique Dentaire',
    url: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Chariot Ergonomique & Poste Mobile',
    url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Instruments Dentaires & Hygiène',
    url: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Fauteuil & Équipement Clinique',
    url: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Usineuse CAD/CAM Haute Précision',
    url: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Four à Céramique & Frittage',
    url: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Matériaux & Disques Prothétiques',
    url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=1200&q=80',
  },
];

// Rich specs templates by category
const SPEC_TEMPLATES: Record<string, ProductSpec[]> = {
  scanner: [
    { label: 'Technologie de Numérisation', value: 'Lumière Structurée HD sans Poudrage' },
    { label: 'Vitesse Arcade Complète', value: '< 30 secondes' },
    { label: 'Précision Clinique', value: '< 10 µm' },
    { label: 'Poids de la Pièce à Main', value: '198 g (Ultra-Légère)' },
    { label: 'Formats d\'Export', value: 'STL, PLY, OBJ ouverts sans licence' },
    { label: 'Embouts Fournis', value: '4 embouts autoclavables (100 cycles) + embout pédiatrique' },
    { label: 'Système Anti-Buée', value: 'Chauffe instantanée automatique intelligente' },
    { label: 'Détection IA', value: 'Filtrage automatique des tissus mous (langue, joues)' },
    { label: 'Garantie', value: '2 Ans Garantie Officielle ADN' },
  ],
  photogrammetry: [
    { label: 'Technologie', value: 'Photogrammétrie Stéréoscopique Calibrée Métrologique' },
    { label: 'Précision Angulaire & Spatiale', value: '< 5 microns (Validé All-on-X)' },
    { label: 'Temps d\'Acquisition', value: '< 10 secondes pour arcade complète' },
    { label: 'Indication Clinique', value: 'Mise en charge immédiate, All-on-4 / All-on-6 / All-on-8' },
    { label: 'Scan Bodies Requis', value: 'Scan bodies magnétiques codés réutilisables (titane médical)' },
    { label: 'Logiciel Compatible', value: 'Exocad, 3Shape Dental System, Blender for Dental' },
    { label: 'Workstation Dédiée', value: 'Écran tactile médical haute résolution avec GPU dédié' },
    { label: 'Garantie', value: '2 Ans Garantie & Support Métrologique ADN' },
  ],
  autoclave: [
    { label: 'Volume de Chambre', value: '23 Litres (Acier Inoxydable 304 Médical)' },
    { label: 'Classification', value: 'Classe B Médicale & Dentaire (Norme EN 13060)' },
    { label: 'Système de Vide', value: 'Pompe à pré-vide fractionné à 3 temps (-0.85 bar)' },
    { label: 'Températures & Cycles', value: '121°C et 134°C (Universel, Creux, Prion, Rapide)' },
    { label: 'Affichage & Contrôle', value: 'Écran LCD couleur avec courbes P/T en temps réel' },
    { label: 'Traçabilité', value: 'Export automatique sur clé USB + imprimante thermique intégrée' },
    { label: 'Réservoirs', value: 'Double réservoir indépendant (Eau Propre / Eau Usée)' },
    { label: 'Garantie', value: '2 Ans Pièces & Main d\'œuvre' },
  ],
  sealer: [
    { label: 'Largeur de Soudure', value: '12 mm (Scellage hermétique conforme DIN 58953-7)' },
    { label: 'Largeur Maximale Rouleau', value: '300 mm' },
    { label: 'Régulation Thermique', value: 'Électronique avec maintien constant de température' },
    { label: 'Système de Coupe', value: 'Couteau coulissant double-lame affûté longue durée' },
    { label: 'Porte-Rouleaux', value: 'Intégré, acceptant plusieurs diamètres simultanément' },
    { label: 'Puissance & Alimentation', value: '500 W - 220V / 50Hz' },
    { label: 'Garantie', value: '2 Ans Garantie ADN' },
  ],
  distiller: [
    { label: 'Capacité de Production', value: '1 Litre par Heure d\'eau pure' },
    { label: 'Volume de Cuve', value: '4 Litres' },
    { label: 'Matériau de la Chambre', value: 'Acier Inoxydable 304 sans soudure' },
    { label: 'Filtration Finale', value: 'Filtre charbon actif de qualité médicale' },
    { label: 'Sécurité Thermique', value: 'Arrêt automatique à 160°C en fin de cycle' },
    { label: 'Consommation', value: '750 W' },
    { label: 'Garantie', value: '2 Ans Garantie ADN' },
  ],
  cart: [
    { label: 'Matériau Châssis', value: 'Aluminium Médical Anodisé résistant aux désinfectants' },
    { label: 'Support Écran', value: 'Bras articulé 360° VESA (Hauteur et inclinaison réglables)' },
    { label: 'Support Scanner', value: 'Berceau magnétique universel avec passe-câbles intégré' },
    { label: 'Rangement Sécurisé', value: 'Tiroir verrouillable à clé pour accessoires et PC' },
    { label: 'Système Roulant', value: '4 roulettes médicales silencieuses avec freins individuels' },
    { label: 'Alimentation Intégrée', value: 'Multiprise protégée avec filtre parafoudre interne' },
    { label: 'Garantie', value: '2 Ans Garantie ADN' },
  ],
  milling: [
    { label: 'Nombre d\'Axes', value: '5 Axes Simultanés (X, Y, Z, A, B)' },
    { label: 'Vitesse de Broche', value: '60,000 tr/min (Moteur Brushless haute précision)' },
    { label: 'Changeur d\'Outils', value: 'Automatique à 6 à 10 positions avec capteur de longueur' },
    { label: 'Matériaux Compatibles', value: 'Zircone, PMMA, PEEK, Cire, Composite, Céramique Hybride' },
    { label: 'Type d\'Usinage', value: 'À sec avec aspiration synchronisée ou sous arrosage' },
    { label: 'Précision de Répétabilité', value: '± 0.005 mm' },
    { label: 'Pression d\'Air Requise', value: '0.4 - 0.7 MPa' },
    { label: 'Garantie', value: '2 Ans Garantie Officielle ADN avec installation sur site' },
  ],
  furnace: [
    { label: 'Moufle de Chauffe', value: 'Tube Quartz Haute Pureté homogène' },
    { label: 'Température Maximale', value: '1,200 °C (Régulation numérique au degré près)' },
    { label: 'Technologie de Pressée', value: 'Capteur de pression dynamique breveté' },
    { label: 'Interface Utilisateur', value: 'Écran tactile couleur 7" avec sauvegarde USB' },
    { label: 'Niveau de Pompe à Vide', value: 'Pompe haute efficacité silencieuse sans huile' },
    { label: 'Programmes Mémorisables', value: '500 programmes céramiques et disilicates' },
    { label: 'Garantie', value: '2 Ans Garantie ADN' },
  ],
  dentalunit: [
    { label: 'Origine & Châssis', value: 'Italie (Châssis fonte d\'aluminium garanti anti-corrosion)' },
    { label: 'Système d\'Élévation', value: 'Électromécanique silencieux avec compensation anti-écrasement' },
    { label: 'Tablette Praticien', value: 'Fouets suspendus ou cordons pendants (5 instruments)' },
    { label: 'Console Tactile', value: 'Écran HD 7" avec gestion des paramètres rotatifs' },
    { label: 'Éclairage Scialytique', value: 'LED Venus Plus avec réglage de 8,000 à 50,000 Lux' },
    { label: 'Désinfection & Hygiène', value: 'Système automatique de décontamination continue des tubulures' },
    { label: 'Sellerie', value: 'Mousse à mémoire de forme sans couture facile à décontaminer' },
    { label: 'Garantie', value: '2 Ans Garantie Officielle ADN avec contrat SAV' },
  ],
};

const DEFAULT_NEW_PRODUCT: Product = {
  id: '',
  name: '',
  brand: '3D Dental Systems',
  brandLabel: '3D Dental Systems AI',
  category: 'scanners',
  categoryLabel: 'Scanner Intra-Oral 3D',
  tagline: '',
  description: '',
  fullOverview: '',
  image: PRESET_IMAGES[1].url,
  gallery: [],
  stockStatus: 'in_stock',
  priceNote: 'Sur Devis Immédiat',
  warranty: '2 Ans Garantie Officielle ADN',
  specs: SPEC_TEMPLATES.scanner,
  features: [
    'Importation officielle exclusive et certifiée pour l\'Algérie par ADN Dental',
    'Installation sur site, étalonnage et formation pratique certifiée pour l\'équipe clinique',
    'Service après-vente qualifié et disponibilité immédiate des pièces de rechange à Alger',
  ],
  isFeatured: false,
};

export const AdminProductsTab: React.FC = () => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    bulkDeleteProducts,
    bulkUpdateStockStatus,
    bulkToggleFeatured,
    toggleFeatured,
    duplicateProduct,
    exportProductsCodeTypeScript,
    exportFullBackup,
    hasCustomEdits,
    storageStats,
    brands,
    categories,
  } = useCatalog();

  const categoryOptions = useMemo(() => [
    ...categories.map((c) => ({
      id: c.id,
      label: c.label,
      defaultBadge: c.badge || c.label,
    })),
    { id: 'custom', label: '+ Catégorie Personnalisée...', defaultBadge: 'Équipement Spécialisé' },
  ], [categories]);

  const brandOptions = useMemo(() => [
    ...brands.map((b) => ({
      id: b.id,
      label: b.countryOrNote ? `${b.name} (${b.countryOrNote})` : b.name,
      official: b.name,
    })),
    { id: 'custom', label: '+ Autre Marque Constructeur...', official: '' },
  ], [brands]);

  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Multi-selection for bulk actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [formActiveSection, setFormActiveSection] = useState<'identity' | 'description' | 'specs' | 'media'>('identity');
  const [formData, setFormData] = useState<Product>(DEFAULT_NEW_PRODUCT);
  const [previewTab, setPreviewTab] = useState<'form' | 'preview'>('form');
  const [customBrandInput, setCustomBrandInput] = useState('');
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [newFeatureInput, setNewFeatureInput] = useState('');

  // Delete modal
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);

  // Persistence Info Modal
  const [persistenceModalOpen, setPersistenceModalOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Unique brands in database
  const availableBrands: string[] = Array.from(new Set<string>(products.map((p) => p.brand))).filter(Boolean);
  const availableCategories: string[] = Array.from(new Set<string>(products.map((p) => p.category))).filter(Boolean);

  // Filtering
  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch =
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.categoryLabel && p.categoryLabel.toLowerCase().includes(q)) ||
      (p.tagline && p.tagline.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q));

    const matchBrand = selectedBrand === 'all' || p.brand.toLowerCase() === selectedBrand.toLowerCase();
    const matchCat = selectedCategory === 'all' || p.category.toLowerCase() === selectedCategory.toLowerCase();

    return matchSearch && matchBrand && matchCat;
  });

  const handleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((p) => p.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  // Open Create
  const handleOpenCreate = () => {
    setModalMode('add');
    const autoId = `item-${Date.now().toString().slice(-6)}`;
    setFormData({
      ...DEFAULT_NEW_PRODUCT,
      id: autoId,
    });
    setFormActiveSection('identity');
    setPreviewTab('form');
    setCustomBrandInput('');
    setCustomCategoryInput('');
    setNewFeatureInput('');
    setIsModalOpen(true);
  };

  // Open Edit
  const handleOpenEdit = (p: Product) => {
    setModalMode('edit');
    setFormData(JSON.parse(JSON.stringify(p)));
    setFormActiveSection('identity');
    setPreviewTab('form');
    const knownBrands = brandOptions.map((b) => b.id);
    setCustomBrandInput(!knownBrands.includes(p.brand) ? p.brand : '');
    const knownCats = categoryOptions.map((c) => c.id);
    setCustomCategoryInput(!knownCats.includes(p.category) ? p.category : '');
    setNewFeatureInput('');
    setIsModalOpen(true);
  };

  // Upload main image with compression
  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressed = await compressImageFile(file, 1200, 1200, 0.82);
        setFormData((prev) => ({ ...prev, image: compressed }));
        showToast('Photo principale optimisée et chargée !');
      } catch {
        alert('Erreur lors du chargement de l\'image.');
      }
    }
  };

  // Upload gallery photo
  const handleGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressed = await compressImageFile(file, 1200, 1200, 0.82);
        setFormData((prev) => ({
          ...prev,
          gallery: [...(prev.gallery || []), compressed],
        }));
        showToast('Photo de galerie ajoutée !');
      } catch {
        alert('Erreur lors de l\'ajout de la photo.');
      }
    }
  };

  // Apply template specs
  const applyTemplate = (key: string) => {
    const specs = SPEC_TEMPLATES[key] || [];
    setFormData((prev) => ({
      ...prev,
      specs: JSON.parse(JSON.stringify(specs)),
    }));
    showToast(`Modèle technique "${key.toUpperCase()}" appliqué !`);
  };

  // Add Feature
  const handleAddFeature = () => {
    if (!newFeatureInput.trim()) return;
    setFormData((prev) => ({
      ...prev,
      features: [...(prev.features || []), newFeatureInput.trim()],
    }));
    setNewFeatureInput('');
  };

  // Remove Feature
  const handleRemoveFeature = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      features: (prev.features || []).filter((_, i) => i !== idx),
    }));
  };

  // Handle Save
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Le nom de l\'équipement est obligatoire.');
      return;
    }

    let finalId = formData.id.trim();
    if (!finalId) {
      finalId = formData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }

    const finalBrand = customBrandInput.trim() || formData.brand || 'ADN Dental';
    const finalCategory = customCategoryInput.trim() || formData.category || 'scanners';

    const payload: Product = {
      ...formData,
      id: finalId,
      brand: finalBrand,
      category: finalCategory,
      categoryLabel: formData.categoryLabel || finalCategory,
      gallery: formData.gallery && formData.gallery.length > 0 ? formData.gallery : [formData.image],
    };

    if (modalMode === 'add') {
      const exists = products.some((p) => p.id === payload.id);
      if (exists) {
        payload.id = `${payload.id}-${Date.now().toString().slice(-4)}`;
      }
      const res = await addProduct(payload);
      if (res && res.success) {
        showToast(`Équipement "${payload.name}" enregistré et synchronisé sur le site web !`);
      } else {
        showToast(res?.message || `Équipement "${payload.name}" sauvegardé !`);
      }
    } else {
      const res = await updateProduct(payload.id, payload);
      if (res && res.success) {
        showToast(`Équipement "${payload.name}" mis à jour et synchronisé sur le site web !`);
      } else {
        showToast(`Équipement "${payload.name}" mis à jour !`);
      }
    }

    setIsModalOpen(false);
  };

  // Copy products.ts code to clipboard
  const handleCopyTypeScriptCode = () => {
    try {
      const code = exportProductsCodeTypeScript();
      navigator.clipboard.writeText(code);
      showToast('Code complet products.ts copié dans le presse-papier !');
    } catch {
      alert('Impossible de copier automatiquement. Utilisez le téléchargement JSON.');
    }
  };

  // Download products.ts file
  const handleDownloadTypeScriptFile = () => {
    const code = exportProductsCodeTypeScript();
    const blob = new Blob([code], { type: 'text/typescript' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'products.ts';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Fichier "products.ts" téléchargé avec succès !');
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[160] bg-emerald-600 text-white px-5 py-3.5 rounded-2xl shadow-2xl text-xs font-bold uppercase tracking-wider flex items-center gap-2.5 animate-in slide-in-from-bottom duration-200">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Safety & Persistence Quick Card */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/95 to-zinc-900 border border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                Synchronisation Serveur Active • Multi-Appareils
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                Visible par tous les visiteurs du site
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white">
              Tous vos ajouts et modifications de produits sont enregistrés sur le serveur central
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5 max-w-2xl">
              Dès que vous ajoutez ou modifiez un équipement, le catalogue est mis à jour sur le serveur ADN Dental. Vos visiteurs et clients le voient instantanément sur leur téléphone, tablette ou ordinateur.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            onClick={handleCopyTypeScriptCode}
            className="bg-zinc-800 hover:bg-[#FF6600] text-zinc-200 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
            title="Copier le code TypeScript à insérer dans src/data/products.ts"
          >
            <FileCode2 className="w-4 h-4 text-[#FF6600] hover:text-white" />
            <span>Copier Code products.ts</span>
          </button>

          <button
            onClick={() => setPersistenceModalOpen(true)}
            className="bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Détails sur la sauvegarde"
          >
            <Info className="w-4 h-4 text-zinc-400" />
            <span>Aide Pérennité</span>
          </button>
        </div>
      </div>

      {/* Main Toolbar & Search */}
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search bar */}
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher équipement (ex: V6, Autoclave, Scelleuse, Chariot, Castellini, DGSHAPE)..."
              className="w-full bg-black/60 border border-zinc-800 rounded-2xl pl-11 pr-10 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF6600] transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* View mode toggle */}
            <div className="bg-black/60 border border-zinc-800 rounded-xl p-1 flex items-center">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg text-xs transition-colors ${
                  viewMode === 'grid' ? 'bg-[#FF6600] text-white' : 'text-zinc-400 hover:text-white'
                }`}
                title="Affichage en Grille"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-2 rounded-lg text-xs transition-colors ${
                  viewMode === 'table' ? 'bg-[#FF6600] text-white' : 'text-zinc-400 hover:text-white'
                }`}
                title="Affichage en Tableau"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleOpenCreate}
              className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#FF6600]/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Ajouter Équipement</span>
            </button>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="space-y-3 pt-3 border-t border-zinc-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 mr-2 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-[#FF6600]" />
              Catégorie :
            </span>
            {[
              { id: 'all', label: 'Toutes les Catégories' },
              { id: 'scanners', label: 'Scanners & Photogrammétrie' },
              { id: 'hygiene', label: 'Stérilisation & Hygiène' },
              { id: 'units', label: 'Chariots & Fauteuils' },
              { id: 'milling', label: 'Usineuses CAD/CAM' },
              { id: 'furnaces', label: 'Fours Céramique' },
              { id: 'suction', label: 'Aspirations' },
            ].map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  selectedCategory === c.id
                    ? 'bg-[#FF6600] text-white shadow-md shadow-[#FF6600]/20'
                    : 'bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Brand Filter Chips */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 mr-2">
                Marque :
              </span>
              <button
                onClick={() => setSelectedBrand('all')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  selectedBrand === 'all'
                    ? 'bg-zinc-700 text-white'
                    : 'bg-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                Toutes
              </button>
              {availableBrands.map((bName) => (
                <button
                  key={bName}
                  onClick={() => setSelectedBrand(bName)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    selectedBrand.toLowerCase() === bName.toLowerCase()
                      ? 'bg-zinc-700 text-white'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white'
                  }`}
                >
                  {bName}
                </button>
              ))}
            </div>

            <div className="text-xs text-zinc-400 font-bold">
              Affichage de <span className="text-white font-mono">{filtered.length}</span> / {products.length} équipements
            </div>
          </div>
        </div>

        {/* Bulk Action Bar (when items are selected) */}
        {selectedIds.length > 0 && (
          <div className="bg-[#FF6600]/10 border border-[#FF6600]/30 rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2 text-xs font-bold text-[#FF6600]">
              <CheckSquare className="w-4 h-4" />
              <span>{selectedIds.length} sélectionné(s)</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => {
                  bulkUpdateStockStatus(selectedIds, 'in_stock');
                  showToast('Statut mis à jour : En Stock Alger');
                }}
                className="bg-zinc-800 hover:bg-zinc-700 text-xs px-3 py-1.5 rounded-xl font-bold text-emerald-400"
              >
                En Stock
              </button>
              <button
                onClick={() => {
                  bulkUpdateStockStatus(selectedIds, 'on_order');
                  showToast('Statut mis à jour : Sur Commande');
                }}
                className="bg-zinc-800 hover:bg-zinc-700 text-xs px-3 py-1.5 rounded-xl font-bold text-amber-400"
              >
                Sur Commande
              </button>

              <button
                onClick={() => {
                  bulkToggleFeatured(selectedIds, true);
                  showToast('Éléments mis en vedette accueil');
                }}
                className="bg-zinc-800 hover:bg-zinc-700 text-xs px-3 py-1.5 rounded-xl font-bold text-yellow-300"
              >
                ★ Mettre en Vedette
              </button>

              <button
                onClick={() => setBulkDeleteConfirmOpen(true)}
                className="bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white text-xs px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Supprimer</span>
              </button>

              <button
                onClick={() => setSelectedIds([])}
                className="text-zinc-400 hover:text-white text-xs px-2"
              >
                Désélectionner
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Products Display (Grid or Table) */}
      {filtered.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-12 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-zinc-500 mx-auto" />
          <h3 className="text-lg font-bold text-white uppercase font-['Space_Grotesk']">
            Aucun équipement trouvé
          </h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            Ajustez vos filtres de recherche ou cliquez sur "+ Ajouter Équipement" pour enrichir le catalogue.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <div
              key={p.id}
              className={`bg-zinc-900 border ${
                selectedIds.includes(p.id) ? 'border-[#FF6600] ring-1 ring-[#FF6600]' : 'border-zinc-800 hover:border-zinc-700'
              } rounded-3xl p-5 flex flex-col justify-between space-y-4 transition-all shadow-lg group relative overflow-hidden`}
            >
              <div className="space-y-3.5">
                {/* Image and badges */}
                <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-black border border-zinc-800">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Multi-select checkbox */}
                  <button
                    onClick={() => toggleSelectOne(p.id)}
                    className="absolute top-3 left-3 z-10 p-1.5 rounded-lg bg-black/70 backdrop-blur-md text-white hover:text-[#FF6600] transition-colors"
                  >
                    {selectedIds.includes(p.id) ? (
                      <CheckSquare className="w-4 h-4 text-[#FF6600]" />
                    ) : (
                      <Square className="w-4 h-4 text-zinc-400" />
                    )}
                  </button>

                  {/* Badges: Brand & Category */}
                  <div className="absolute top-3 left-12 flex flex-wrap gap-1.5 max-w-[70%]">
                    <span className="bg-black/85 backdrop-blur-md text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-md border border-white/10">
                      {p.brand}
                    </span>
                    <span className="bg-[#FF6600]/90 backdrop-blur-md text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-md shadow">
                      {p.categoryLabel || p.category}
                    </span>
                  </div>

                  {/* Featured star */}
                  <button
                    onClick={() => toggleFeatured(p.id)}
                    className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all cursor-pointer ${
                      p.isFeatured
                        ? 'bg-amber-400 text-black shadow-lg shadow-amber-400/30'
                        : 'bg-black/60 text-zinc-400 hover:text-white'
                    }`}
                    title={p.isFeatured ? 'En vedette accueil' : 'Non en vedette'}
                  >
                    <Star className={`w-3.5 h-3.5 ${p.isFeatured ? 'fill-current' : ''}`} />
                  </button>

                  {/* Stock status indicator */}
                  <div className="absolute bottom-2.5 left-3">
                    <span
                      className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md backdrop-blur-md ${
                        p.stockStatus === 'on_order'
                          ? 'bg-amber-500/90 text-black'
                          : p.stockStatus === 'showroom_demo'
                          ? 'bg-blue-500/90 text-white'
                          : 'bg-emerald-500/90 text-white'
                      }`}
                    >
                      {p.stockStatus === 'on_order'
                        ? 'Sur Commande'
                        : p.stockStatus === 'showroom_demo'
                        ? 'Démo Showroom Rouïba'
                        : 'En Stock Alger'}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div>
                  <h3 className="text-lg font-black uppercase font-['Space_Grotesk'] text-white truncate">
                    {p.name}
                  </h3>
                  <p className="text-[#FF6600] text-xs font-bold line-clamp-1">
                    {p.tagline || p.categoryLabel}
                  </p>
                  <p className="text-zinc-400 text-xs line-clamp-2 mt-1">
                    {p.description}
                  </p>
                </div>

                {/* Specs count & features count */}
                <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                  <span className="bg-zinc-800/80 px-2 py-0.5 rounded font-mono">
                    {p.specs?.length || 0} Caractéristiques
                  </span>
                  <span className="bg-zinc-800/80 px-2 py-0.5 rounded font-mono">
                    {p.features?.length || 0} Avantages
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(p)}
                    className="bg-zinc-800 hover:bg-[#FF6600] text-zinc-200 hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Modifier</span>
                  </button>

                  <button
                    onClick={() => duplicateProduct(p.id)}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 p-2 rounded-xl text-xs transition-colors"
                    title="Dupliquer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <a
                    href={`#/product/${p.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 p-2 rounded-xl text-xs transition-colors"
                    title="Voir fiche publique"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </a>
                </div>

                <button
                  onClick={() => setProductToDelete(p)}
                  className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white p-2 rounded-xl text-xs transition-colors cursor-pointer"
                  title="Supprimer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* TABLE LIST VIEW */
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-black/60 text-zinc-400 font-extrabold uppercase tracking-wider border-b border-zinc-800">
                <tr>
                  <th className="p-4 w-10">
                    <button onClick={handleSelectAll}>
                      {selectedIds.length === filtered.length && filtered.length > 0 ? (
                        <CheckSquare className="w-4 h-4 text-[#FF6600]" />
                      ) : (
                        <Square className="w-4 h-4 text-zinc-500" />
                      )}
                    </button>
                  </th>
                  <th className="p-4">Équipement</th>
                  <th className="p-4">Marque</th>
                  <th className="p-4">Catégorie</th>
                  <th className="p-4">Description Résumé</th>
                  <th className="p-4">Disponibilité</th>
                  <th className="p-4">Vedette</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-800/40 transition-colors">
                    <td className="p-4">
                      <button onClick={() => toggleSelectOne(p.id)}>
                        {selectedIds.includes(p.id) ? (
                          <CheckSquare className="w-4 h-4 text-[#FF6600]" />
                        ) : (
                          <Square className="w-4 h-4 text-zinc-500" />
                        )}
                      </button>
                    </td>
                    <td className="p-4 flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-12 h-10 object-cover rounded-lg bg-black border border-zinc-800 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-white text-sm">{p.name}</div>
                        <div className="text-[10px] text-zinc-500 font-mono">{p.id}</div>
                      </div>
                    </td>
                    <td className="p-4 font-bold">{p.brand}</td>
                    <td className="p-4">
                      <span className="bg-zinc-800 text-zinc-200 px-2 py-0.5 rounded text-[10px] font-bold">
                        {p.categoryLabel || p.category}
                      </span>
                    </td>
                    <td className="p-4 max-w-xs text-zinc-400 truncate">
                      {p.description || p.tagline}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          p.stockStatus === 'on_order'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}
                      >
                        {p.stockStatus === 'on_order' ? 'Sur Commande' : 'En Stock Alger'}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => toggleFeatured(p.id)}
                        className={`p-1.5 rounded-lg ${
                          p.isFeatured ? 'text-amber-400' : 'text-zinc-600 hover:text-zinc-400'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${p.isFeatured ? 'fill-current' : ''}`} />
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-300 hover:text-white"
                        title="Modifier"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => duplicateProduct(p.id)}
                        className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-300 hover:text-white"
                        title="Dupliquer"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setProductToDelete(p)}
                        className="p-1.5 hover:bg-red-500/20 rounded-lg text-red-400"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          ADD / EDIT MODAL (EXPANDED WITH ALL DESCRIPTIONS & CATEGORY SELECTION)
         ===================================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[140] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-4xl rounded-3xl p-6 sm:p-8 text-white relative shadow-2xl my-6 max-h-[92vh] overflow-y-auto">
            
            {/* Header with Live Preview toggle */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6 sticky -top-6 bg-zinc-900/95 backdrop-blur-md z-20 -mx-6 px-6 sm:-mx-8 sm:px-8">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF6600] block mb-0.5">
                  {modalMode === 'add' ? 'Ajout Nouvel Équipement' : `Édition : ${formData.name}`}
                </span>
                <h2 className="text-xl sm:text-2xl font-black uppercase font-['Space_Grotesk'] text-white">
                  {modalMode === 'add' ? 'Créer une Fiche Équipement' : 'Modifier Description, Catégorie & Données'}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-black/60 border border-zinc-800 rounded-xl p-1 flex">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('form')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors ${
                      previewTab === 'form' ? 'bg-[#FF6600] text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Formulaire
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('preview')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors ${
                      previewTab === 'preview' ? 'bg-[#FF6600] text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Aperçu Direct
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {previewTab === 'preview' ? (
              /* LIVE PREVIEW VIEW */
              <div className="space-y-6 animate-in fade-in duration-150">
                <div className="bg-white text-zinc-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-zinc-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    <div className="aspect-square bg-zinc-100 rounded-2xl overflow-hidden border border-zinc-200">
                      <img src={formData.image} alt={formData.name} className="w-full h-full object-cover" />
                    </div>

                    <div className="space-y-4">
                      <div className="inline-flex items-center gap-2 bg-[#FF6600]/10 text-[#FF6600] font-black text-xs px-3 py-1 rounded-full uppercase">
                        <span>{formData.brand}</span>
                        <span>•</span>
                        <span>{formData.categoryLabel || formData.category}</span>
                      </div>

                      <h1 className="text-2xl sm:text-3xl font-black uppercase font-['Space_Grotesk'] text-zinc-900 leading-tight">
                        {formData.name || 'Nom de l\'appareil'}
                      </h1>

                      {formData.tagline && (
                        <p className="text-[#FF6600] font-bold text-sm">
                          {formData.tagline}
                        </p>
                      )}

                      <p className="text-zinc-600 text-sm leading-relaxed">
                        {formData.description || 'Aucune description courte renseignée pour l\'instant.'}
                      </p>

                      {formData.fullOverview && (
                        <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-xs text-zinc-700 leading-relaxed">
                          <strong className="block mb-1 text-zinc-900 font-bold uppercase text-[10px]">Présentation Clinique :</strong>
                          {formData.fullOverview}
                        </div>
                      )}

                      <div className="pt-3 border-t border-zinc-200 space-y-2">
                        <div className="text-xs font-black uppercase tracking-wider text-zinc-800">
                          Spécifications techniques ({formData.specs?.length || 0}) :
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {formData.specs?.map((s, idx) => (
                            <div key={idx} className="bg-zinc-50 p-2 rounded-lg border border-zinc-200">
                              <span className="text-zinc-400 font-bold block text-[10px]">{s.label}</span>
                              <span className="font-bold text-zinc-900">{s.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('form')}
                    className="bg-zinc-800 text-white px-5 py-3 rounded-xl text-xs font-bold uppercase"
                  >
                    Retour aux champs
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="bg-[#FF6600] text-white px-6 py-3 rounded-xl text-xs font-black uppercase"
                  >
                    Enregistrer l'équipement
                  </button>
                </div>
              </div>
            ) : (
              /* FORM FIELDS - ORGANIZED INTO 4 SECTIONS */
              <form onSubmit={handleSave} className="space-y-6">
                
                {/* Form Section Navigation */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-800">
                  {[
                    { id: 'identity', label: '1. Catégorie & Identité', icon: SlidersHorizontal },
                    { id: 'description', label: '2. Descriptions & Avantages', icon: BookOpen },
                    { id: 'specs', label: '3. Fiche Technique & Métrologie', icon: Layers },
                    { id: 'media', label: '4. Photos & Médias', icon: UploadCloud },
                  ].map((sec) => {
                    const Icon = sec.icon;
                    const isActive = formActiveSection === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => setFormActiveSection(sec.id as any)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#FF6600] text-white shadow-md'
                            : 'bg-zinc-800/80 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{sec.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* =============================================================
                    SECTION 1: CATEGORY & IDENTITY ("WHAT IS IT")
                   ============================================================= */}
                {formActiveSection === 'identity' && (
                  <div className="space-y-5 animate-in fade-in duration-150">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Product Name */}
                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                          Nom de l'équipement *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="ex. V6 AI Intraoral Scanner, Autoclave 23 L LCD, SEAL 120, All in One Cart, DWX-53DC..."
                          className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6600]"
                        />
                      </div>

                      {/* Category Selection ("What it is") */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 flex items-center justify-between">
                          <span>Catégorie (Que fait l'appareil ?) *</span>
                          <span className="text-[#FF6600] text-[10px]">Indispensable</span>
                        </label>
                        <select
                          value={categoryOptions.some((c) => c.id === formData.category) ? formData.category : 'custom'}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === 'custom') {
                              setFormData({ ...formData, category: 'custom' });
                            } else {
                              const found = categoryOptions.find((c) => c.id === val);
                              setFormData({
                                ...formData,
                                category: val,
                                categoryLabel: found ? found.defaultBadge : formData.categoryLabel,
                              });
                            }
                          }}
                          className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6600]"
                        >
                          {categoryOptions.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Custom Category Input if custom selected */}
                      {formData.category === 'custom' && (
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                            Identifiant de catégorie personnalisée
                          </label>
                          <input
                            type="text"
                            value={customCategoryInput}
                            onChange={(e) => setCustomCategoryInput(e.target.value)}
                            placeholder="ex. lasers, radiologie, microscopes..."
                            className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6600]"
                          />
                        </div>
                      )}

                      {/* Category Display Label (Badge on public site) */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                          Badge / Libellé Affiché sur le site
                        </label>
                        <input
                          type="text"
                          value={formData.categoryLabel}
                          onChange={(e) => setFormData({ ...formData, categoryLabel: e.target.value })}
                          placeholder="ex. Scanners & Photogrammétrie 3D, Autoclaves Classe B 23L..."
                          className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6600]"
                        />
                      </div>

                      {/* Brand Selection */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                          Marque Constructeur
                        </label>
                        <select
                          value={brandOptions.some((b) => b.id === formData.brand) ? formData.brand : 'custom'}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === 'custom') {
                              setFormData({ ...formData, brand: '' });
                            } else {
                              const found = brandOptions.find((b) => b.id === val);
                              setFormData({
                                ...formData,
                                brand: val,
                                brandLabel: found ? found.official : val,
                              });
                            }
                          }}
                          className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6600]"
                        >
                          {brandOptions.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Custom Brand Input */}
                      {(!brandOptions.some((b) => b.id === formData.brand) || formData.brand === '') && (
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                            Nom de la marque personnalisée
                          </label>
                          <input
                            type="text"
                            value={customBrandInput}
                            onChange={(e) => {
                              setCustomBrandInput(e.target.value);
                              setFormData({ ...formData, brand: e.target.value });
                            }}
                            placeholder="ex. Shining 3D, Runyes, Eighteeth..."
                            className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6600]"
                          />
                        </div>
                      )}

                      {/* URL Slug ID */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                          Identifiant URL (Slug)
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.id}
                          onChange={(e) => setFormData({ ...formData, id: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                          className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm font-mono text-zinc-300 focus:outline-none focus:border-[#FF6600]"
                        />
                      </div>

                      {/* Stock Status */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                          Disponibilité & Stock
                        </label>
                        <select
                          value={formData.stockStatus || 'in_stock'}
                          onChange={(e) => setFormData({ ...formData, stockStatus: e.target.value as StockStatus })}
                          className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6600]"
                        >
                          <option value="in_stock">En Stock (Showroom Rouïba Alger)</option>
                          <option value="on_order">Disponible sur Commande Usine</option>
                          <option value="showroom_demo">Unité Démo Showroom Rouïba</option>
                          <option value="new_arrival">Nouveauté 2026</option>
                        </select>
                      </div>

                      {/* Warranty */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                          Garantie Fournie
                        </label>
                        <input
                          type="text"
                          value={formData.warranty || '2 Ans Garantie Officielle ADN'}
                          onChange={(e) => setFormData({ ...formData, warranty: e.target.value })}
                          className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6600]"
                        />
                      </div>

                      {/* Price Note */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                          Mention Tarifaire
                        </label>
                        <input
                          type="text"
                          value={formData.priceNote || 'Sur Devis Immédiat'}
                          onChange={(e) => setFormData({ ...formData, priceNote: e.target.value })}
                          placeholder="ex. Sur Devis Immédiat, Facilités de paiement..."
                          className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6600]"
                        />
                      </div>

                    </div>
                  </div>
                )}

                {/* =============================================================
                    SECTION 2: DESCRIPTIONS & CLINICAL CONTENT
                   ============================================================= */}
                {formActiveSection === 'description' && (
                  <div className="space-y-5 animate-in fade-in duration-150">
                    
                    {/* Tagline */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 flex items-center justify-between">
                        <span>Accroche / Slogan Marketing Court (1 ligne)</span>
                        <span className="text-zinc-500 text-[10px]">Affiché sur les cartes catalogue</span>
                      </label>
                      <input
                        type="text"
                        value={formData.tagline}
                        onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                        placeholder="ex. Scanner 3D intra-oral ultra-rapide avec IA de filtrage et embouts autoclavables."
                        className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#FF6600]"
                      />
                    </div>

                    {/* Short Description */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 flex items-center justify-between">
                        <span>Description Résumée (2 à 4 phrases) *</span>
                        <span className="text-zinc-500 text-[10px]">{formData.description?.length || 0} caractères</span>
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Résumez les points essentiels de cet équipement, sa fonction clinique principale et ses avantages majeurs pour le praticien ou le prothésiste..."
                        className="w-full bg-black/60 border border-zinc-700 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-[#FF6600] leading-relaxed"
                      />
                    </div>

                    {/* Detailed Full Overview */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 flex items-center justify-between">
                        <span>Présentation Clinique Complète & Approfondie</span>
                        <span className="text-zinc-500 text-[10px]">Affiché en bas de la fiche produit</span>
                      </label>
                      <textarea
                        rows={5}
                        value={formData.fullOverview}
                        onChange={(e) => setFormData({ ...formData, fullOverview: e.target.value })}
                        placeholder="Détaillez le fonctionnement, les protocoles cliniques supportés, la compatibilité logicielle (Exocad, 3Shape...), l'intégration en cabinet et les garanties techniques..."
                        className="w-full bg-black/60 border border-zinc-700 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-[#FF6600] leading-relaxed"
                      />
                    </div>

                    {/* Key Features Bullet List */}
                    <div className="space-y-3 pt-3 border-t border-zinc-800">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 flex items-center justify-between">
                        <span>Points Forts & Avantages Clés ({formData.features?.length || 0})</span>
                        <span className="text-zinc-500 text-[10px]">Affiché sous forme de puces à cocher</span>
                      </label>

                      <div className="space-y-2">
                        {formData.features?.map((feat, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <span className="text-[#FF6600] font-bold text-xs">✓</span>
                            <input
                              type="text"
                              value={feat}
                              onChange={(e) => {
                                const newFeats = [...(formData.features || [])];
                                newFeats[idx] = e.target.value;
                                setFormData({ ...formData, features: newFeats });
                              }}
                              className="flex-1 bg-black/60 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#FF6600]"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveFeature(idx)}
                              className="p-2 text-red-400 hover:text-red-300 cursor-pointer"
                              title="Supprimer cette puce"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Add new feature input */}
                      <div className="flex items-center gap-2 pt-2">
                        <input
                          type="text"
                          value={newFeatureInput}
                          onChange={(e) => setNewFeatureInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddFeature();
                            }
                          }}
                          placeholder="Ajouter un avantage (ex: Export ouvert sans licence, garantie 24 mois...)"
                          className="flex-1 bg-black/40 border border-zinc-700 rounded-xl px-4 py-2.5 text-xs text-white focus:border-[#FF6600]"
                        />
                        <button
                          type="button"
                          onClick={handleAddFeature}
                          className="bg-zinc-800 hover:bg-[#FF6600] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
                        >
                          + Ajouter
                        </button>
                      </div>
                    </div>

                  </div>
                )}

                {/* =============================================================
                    SECTION 3: SPECS & METROLOGY
                   ============================================================= */}
                {formActiveSection === 'specs' && (
                  <div className="space-y-5 animate-in fade-in duration-150">
                    
                    {/* Auto-fill buttons */}
                    <div className="bg-black/60 border border-zinc-800 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#FF6600]" />
                          <span>Modèles de caractéristiques en 1 clic :</span>
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => applyTemplate('scanner')}
                          className="text-[10px] bg-zinc-800 hover:bg-[#FF6600] text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg font-bold uppercase transition-colors"
                        >
                          📸 Scanner 3D
                        </button>
                        <button
                          type="button"
                          onClick={() => applyTemplate('photogrammetry')}
                          className="text-[10px] bg-zinc-800 hover:bg-[#FF6600] text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg font-bold uppercase transition-colors"
                        >
                          📐 Photogrammétrie
                        </button>
                        <button
                          type="button"
                          onClick={() => applyTemplate('autoclave')}
                          className="text-[10px] bg-zinc-800 hover:bg-[#FF6600] text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg font-bold uppercase transition-colors"
                        >
                          🧼 Autoclave Classe B
                        </button>
                        <button
                          type="button"
                          onClick={() => applyTemplate('sealer')}
                          className="text-[10px] bg-zinc-800 hover:bg-[#FF6600] text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg font-bold uppercase transition-colors"
                        >
                          📦 Scelleuse SEAL
                        </button>
                        <button
                          type="button"
                          onClick={() => applyTemplate('cart')}
                          className="text-[10px] bg-zinc-800 hover:bg-[#FF6600] text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg font-bold uppercase transition-colors"
                        >
                          🛒 Chariot Mobile
                        </button>
                        <button
                          type="button"
                          onClick={() => applyTemplate('milling')}
                          className="text-[10px] bg-zinc-800 hover:bg-[#FF6600] text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg font-bold uppercase transition-colors"
                        >
                          ⚙️ Usineuse CAD/CAM
                        </button>
                        <button
                          type="button"
                          onClick={() => applyTemplate('dentalunit')}
                          className="text-[10px] bg-zinc-800 hover:bg-[#FF6600] text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg font-bold uppercase transition-colors"
                        >
                          🛋️ Fauteuil Dentaire
                        </button>
                        <button
                          type="button"
                          onClick={() => applyTemplate('furnace')}
                          className="text-[10px] bg-zinc-800 hover:bg-[#FF6600] text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg font-bold uppercase transition-colors"
                        >
                          ♨️ Four Céramique
                        </button>
                      </div>
                    </div>

                    {/* Specs Table */}
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-2">
                      {formData.specs.map((spec, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={spec.label}
                            onChange={(e) => {
                              const newSpecs = [...formData.specs];
                              newSpecs[idx].label = e.target.value;
                              setFormData({ ...formData, specs: newSpecs });
                            }}
                            placeholder="Caractéristique (ex: Précision)"
                            className="w-1/3 bg-black/60 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                          <input
                            type="text"
                            value={spec.value}
                            onChange={(e) => {
                              const newSpecs = [...formData.specs];
                              newSpecs[idx].value = e.target.value;
                              setFormData({ ...formData, specs: newSpecs });
                            }}
                            placeholder="Valeur technique (ex: < 10 µm)"
                            className="flex-1 bg-black/60 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                specs: formData.specs.filter((_, i) => i !== idx),
                              });
                            }}
                            className="p-2 text-red-400 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            specs: [...formData.specs, { label: 'Caractéristique', value: 'Valeur' }],
                          })
                        }
                        className="text-xs text-[#FF6600] font-bold uppercase hover:underline pt-2 block"
                      >
                        + Ajouter une ligne de spécification
                      </button>
                    </div>

                  </div>
                )}

                {/* =============================================================
                    SECTION 4: MEDIA & PHOTOS
                   ============================================================= */}
                {formActiveSection === 'media' && (
                  <div className="space-y-5 animate-in fade-in duration-150">
                    
                    {/* Main Image */}
                    <div className="bg-black/40 border border-zinc-800 rounded-2xl p-4 space-y-3">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 block">
                        Photo Principale *
                      </label>
                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <img
                          src={formData.image}
                          alt="preview"
                          className="w-32 h-24 object-cover rounded-xl border border-zinc-700 bg-black shrink-0"
                        />
                        <div className="space-y-2 flex-1 w-full">
                          <input
                            type="text"
                            value={formData.image}
                            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                            placeholder="URL de l'image (https://...)"
                            className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-2.5 text-xs text-white"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                            >
                              📁 Téléverser une photo depuis votre appareil
                            </button>
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handleImageFile}
                              className="hidden"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Presets Gallery */}
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold uppercase text-zinc-400 block">
                        Ou choisir parmi les visuels haute définition pré-enregistrés :
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {PRESET_IMAGES.map((img, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setFormData({ ...formData, image: img.url })}
                            className={`p-1.5 rounded-xl border text-left transition-all ${
                              formData.image === img.url
                                ? 'border-[#FF6600] bg-[#FF6600]/10'
                                : 'border-zinc-800 hover:border-zinc-700 bg-zinc-950'
                            }`}
                          >
                            <img src={img.url} alt={img.name} className="w-full h-16 object-cover rounded-lg mb-1" />
                            <span className="text-[9px] text-zinc-400 line-clamp-1 block">{img.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Gallery Images */}
                    <div className="space-y-3 pt-3 border-t border-zinc-800">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                          Galerie d'angles & gros plans ({formData.gallery?.length || 0})
                        </label>
                        <button
                          type="button"
                          onClick={() => galleryInputRef.current?.click()}
                          className="text-xs text-[#FF6600] font-bold uppercase hover:underline cursor-pointer"
                        >
                          + Ajouter une photo de galerie
                        </button>
                        <input
                          ref={galleryInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleGalleryFile}
                          className="hidden"
                        />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {formData.gallery?.map((gUrl, idx) => (
                          <div key={idx} className="relative group rounded-xl overflow-hidden border border-zinc-700 aspect-video bg-black">
                            <img src={gUrl} alt="gallery" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => {
                                setFormData({
                                  ...formData,
                                  gallery: (formData.gallery || []).filter((_, i) => i !== idx),
                                });
                              }}
                              className="absolute top-1 right-1 bg-red-600/90 text-white p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}

                {/* Footer Buttons */}
                <div className="pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <label className="flex items-center gap-2 cursor-pointer self-start sm:self-center">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured || false}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF6600] bg-black border-zinc-700"
                    />
                    <span className="text-xs font-bold text-amber-300">★ Mettre en vedette sur l'accueil</span>
                  </label>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="bg-zinc-800 text-zinc-300 px-5 py-3 rounded-xl text-xs font-bold uppercase cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg shadow-[#FF6600]/25"
                    >
                      Enregistrer l'équipement
                    </button>
                  </div>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

      {/* Persistence Assistance Modal */}
      {persistenceModalOpen && (
        <div className="fixed inset-0 z-[150] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 max-w-lg w-full rounded-3xl p-6 sm:p-8 text-white space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-black uppercase font-['Space_Grotesk'] text-white">
                  Pérennité des Modifications
                </h3>
              </div>
              <button
                onClick={() => setPersistenceModalOpen(false)}
                className="p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-300 font-bold">
                ✓ « Vais-je perdre mes modifications si je mets à jour le site web ? »
              </div>

              <p>
                <strong>1. Dans votre navigateur :</strong> Toutes vos modifications (noms, catégories, descriptions, photos, ajouts) sont sauvegardées automatiquement et immédiatement dans votre navigateur local. Tant que vous ne videz pas vos données de navigation, vous ne perdez rien.
              </p>

              <p>
                <strong>2. Pour tous les visiteurs et futures mises à jour :</strong> Pour que les modifications soient gravées définitivement dans le code source de l'application et visibles par tous les clients sur n'importe quel ordinateur ou smartphone :
              </p>

              <div className="bg-black/60 p-3 rounded-xl border border-zinc-800 font-mono text-[11px] text-zinc-400">
                Fichier source : <span className="text-[#FF6600]">src/data/products.ts</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => {
                  handleCopyTypeScriptCode();
                  setPersistenceModalOpen(false);
                }}
                className="w-full bg-[#FF6600] hover:bg-[#ff771c] text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <FileCode2 className="w-4 h-4" />
                <span>Copier le Code TypeScript products.ts</span>
              </button>

              <button
                onClick={() => {
                  handleDownloadTypeScriptFile();
                  setPersistenceModalOpen(false);
                }}
                className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Télécharger le Fichier products.ts</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-[150] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 max-w-md w-full rounded-3xl p-6 text-white space-y-4">
            <h3 className="text-lg font-black uppercase text-red-400 flex items-center gap-2 font-['Space_Grotesk']">
              <Trash2 className="w-5 h-5" />
              <span>Confirmer la suppression</span>
            </h3>
            <p className="text-xs text-zinc-300">
              Êtes-vous sûr de vouloir supprimer définitivement l'équipement{' '}
              <strong className="text-white">"{productToDelete.name}"</strong> du catalogue ?
            </p>
            <div className="flex justify-end gap-2.5 pt-4 border-t border-zinc-800">
              <button
                onClick={() => setProductToDelete(null)}
                className="bg-zinc-800 text-zinc-300 px-4 py-2 rounded-xl text-xs font-bold"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  deleteProduct(productToDelete.id);
                  setProductToDelete(null);
                  showToast(`Équipement supprimé.`);
                }}
                className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-bold"
              >
                Oui, supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {bulkDeleteConfirmOpen && (
        <div className="fixed inset-0 z-[150] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 max-w-md w-full rounded-3xl p-6 text-white space-y-4">
            <h3 className="text-lg font-black uppercase text-red-400 flex items-center gap-2 font-['Space_Grotesk']">
              <Trash2 className="w-5 h-5" />
              <span>Suppression Multiple</span>
            </h3>
            <p className="text-xs text-zinc-300">
              Confirmez la suppression de ces <strong className="text-white">{selectedIds.length}</strong> équipements sélectionnés ?
            </p>
            <div className="flex justify-end gap-2.5 pt-4 border-t border-zinc-800">
              <button
                onClick={() => setBulkDeleteConfirmOpen(false)}
                className="bg-zinc-800 text-zinc-300 px-4 py-2 rounded-xl text-xs font-bold"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  bulkDeleteProducts(selectedIds);
                  setSelectedIds([]);
                  setBulkDeleteConfirmOpen(false);
                  showToast(`Équipements supprimés.`);
                }}
                className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-bold"
              >
                Supprimer {selectedIds.length} éléments
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
