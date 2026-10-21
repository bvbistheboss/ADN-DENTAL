import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCatalog } from '../context/CatalogContext';
import { ProductCard } from '../components/ProductCard';
import { ArrowRight, ShieldCheck, Wrench, CheckCircle2, ChevronRight, PhoneCall, Sparkles, Award } from 'lucide-react';
import { motion } from 'motion/react';

interface HomePageProps {
  onRequestQuote: (productName?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onRequestQuote }) => {
  const { t } = useLanguage();
  const { products, news } = useCatalog();

  // Flagship 4 products for clean showcase
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 4);

  return (
    <div className="min-h-screen bg-white">
      
      {/* HERO SECTION */}
      <section className="relative bg-[#09090b] text-white pt-32 pb-20 px-4 sm:px-8 overflow-hidden border-b border-zinc-800/80">
        {/* Subtle background dental imaging */}
        <div 
          className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,rgba(255,102,0,0.15),transparent_50%)] pointer-events-none" 
        />
        <div 
          className="absolute right-0 top-0 w-full lg:w-1/2 h-full opacity-25 lg:opacity-40 bg-[url('https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center pointer-events-none [mask-image:linear-gradient(to_left,black,transparent)]"
        />

        <div className="max-w-[1400px] mx-auto w-full relative z-10">
          <div className="max-w-3xl space-y-6">
            
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-[#FF6600] text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t('hero_tag')}</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight font-['Space_Grotesk'] leading-[1.02]">
              {t('hero_title')}
            </h1>

            <p className="text-zinc-300 text-base sm:text-lg leading-relaxed max-w-2xl font-normal">
              {t('hero_sub')}
            </p>

            {/* Clear Primary CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-3">
              <Link
                to="/catalog"
                className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-7 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all inline-flex items-center gap-2 shadow-lg hover:-translate-y-0.5"
              >
                <span>{t('hero_btn')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                onClick={() => onRequestQuote()}
                className="border border-zinc-600 hover:border-zinc-300 text-zinc-100 px-7 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer bg-zinc-900/60"
              >
                {t('hero_quote')}
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* TRUST GUARANTEE RIBBON (Calm, structured, non-animated) */}
      <section className="bg-zinc-50 border-b border-zinc-200/80 py-5 px-4 sm:px-8">
        <div className="max-w-[1400px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-xs text-zinc-700 font-bold uppercase tracking-wider font-['Space_Grotesk']">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-[#FF6600] shrink-0" />
            <span>Distributeur Agréé Algérie</span>
          </div>
          <div className="flex items-center gap-3">
            <Award className="w-4 h-4 text-[#FF6600] shrink-0" />
            <span>Garantie Constructeur 2 Ans</span>
          </div>
          <div className="flex items-center gap-3">
            <Wrench className="w-4 h-4 text-[#FF6600] shrink-0" />
            <span>SAV & Support 58 Wilayas</span>
          </div>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-4 h-4 text-[#FF6600] shrink-0" />
            <span>Formation Clinique Incluse</span>
          </div>
        </div>
      </section>

      {/* 3 CORE CATEGORIES (Direct intuitive entry points) */}
      <section className="py-20 px-4 sm:px-8 max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-[#FF6600] font-bold uppercase tracking-wider text-xs block mb-1">
              {t('cat_tag')}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black uppercase font-['Space_Grotesk'] tracking-tight text-zinc-900">
              {t('cat_title')}
            </h2>
          </div>

          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-700 hover:text-[#FF6600] transition-colors"
          >
            <span>{t('nav_catalog')} (10 modèles)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: 3D Scanners & Photogrammetry */}
          <Link
            to="/catalog?category=scanners"
            className="group relative rounded-3xl overflow-hidden bg-zinc-900 aspect-[4/5] sm:aspect-[3/4] flex flex-col justify-end p-6 sm:p-8 border border-zinc-200/20 hover:border-[#FF6600] transition-all shadow-md"
          >
            <img
              src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80"
              alt="Scanners Intra-Oraux et Photogrammétrie"
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 group-hover:opacity-75 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none" />
            <div className="relative z-10 text-white space-y-2">
              <span className="text-[#FF6600] text-[10px] font-black uppercase tracking-widest block">
                4 Équipements
              </span>
              <h3 className="text-2xl font-black uppercase font-['Space_Grotesk'] leading-tight">
                Scanners & Photogrammétrie
              </h3>
              <p className="text-zinc-300 text-xs leading-relaxed line-clamp-2">
                Scanners intra-oraux V5 et V6 avec IA, et caméras haute précision All-on-X.
              </p>
              <div className="pt-2 inline-flex items-center gap-2 text-xs font-bold uppercase text-[#FF6600] group-hover:translate-x-1 transition-transform">
                <span>Découvrir</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>

          {/* Card 2: Sterilization & Hygiene */}
          <Link
            to="/catalog?category=hygiene"
            className="group relative rounded-3xl overflow-hidden bg-zinc-900 aspect-[4/5] sm:aspect-[3/4] flex flex-col justify-end p-6 sm:p-8 border border-zinc-200/20 hover:border-[#FF6600] transition-all shadow-md"
          >
            <img
              src="https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80"
              alt="Stérilisation et Autoclaves Classe B"
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 group-hover:opacity-75 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none" />
            <div className="relative z-10 text-white space-y-2">
              <span className="text-[#FF6600] text-[10px] font-black uppercase tracking-widest block">
                5 Équipements
              </span>
              <h3 className="text-2xl font-black uppercase font-['Space_Grotesk'] leading-tight">
                Stérilisation & Hygiène
              </h3>
              <p className="text-zinc-300 text-xs leading-relaxed line-clamp-2">
                Autoclaves Classe B (23L et 5L), scelleuses thermiques SEAL 120 et distillateurs d'eau DRINK.
              </p>
              <div className="pt-2 inline-flex items-center gap-2 text-xs font-bold uppercase text-[#FF6600] group-hover:translate-x-1 transition-transform">
                <span>Découvrir</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>

          {/* Card 3: Mobile Workstations & Carts */}
          <Link
            to="/catalog?category=units"
            className="group relative rounded-3xl overflow-hidden bg-zinc-900 aspect-[4/5] sm:aspect-[3/4] flex flex-col justify-end p-6 sm:p-8 border border-zinc-200/20 hover:border-[#FF6600] transition-all shadow-md"
          >
            <img
              src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80"
              alt="Chariots & Postes Mobiles Ergonomiques"
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 group-hover:opacity-75 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none" />
            <div className="relative z-10 text-white space-y-2">
              <span className="text-[#FF6600] text-[10px] font-black uppercase tracking-widest block">
                Poste Ergonomique
              </span>
              <h3 className="text-2xl font-black uppercase font-['Space_Grotesk'] leading-tight">
                Postes & Chariots Mobiles
              </h3>
              <p className="text-zinc-300 text-xs leading-relaxed line-clamp-2">
                Poste mobile All-in-One avec écran tactile inclinable et berceau de scanner sécurisé.
              </p>
              <div className="pt-2 inline-flex items-center gap-2 text-xs font-bold uppercase text-[#FF6600] group-hover:translate-x-1 transition-transform">
                <span>Découvrir</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>

        </div>
      </section>

      {/* FEATURED PRODUCTS (Clean grid) */}
      <section className="py-16 bg-zinc-50 border-y border-zinc-200/80 px-4 sm:px-8">
        <div className="max-w-[1400px] mx-auto space-y-10">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-[#FF6600] font-bold uppercase tracking-wider text-xs block mb-1">
                Sélection Recommandée
              </span>
              <h2 className="text-3xl sm:text-4xl font-black uppercase font-['Space_Grotesk'] tracking-tight text-zinc-900">
                Équipements Phares
              </h2>
            </div>

            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-800 hover:text-[#FF6600] transition-colors"
            >
              <span>Voir tout le catalogue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onRequestQuote={onRequestQuote}
              />
            ))}
          </div>

        </div>
      </section>

      {/* NATIONAL STATS (Clean 4 metrics) */}
      <section className="py-20 px-4 sm:px-8 max-w-[1400px] mx-auto">
        <div className="bg-[#09090b] text-white rounded-3xl p-8 sm:p-14 border border-zinc-800">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-[#FF6600] font-bold uppercase tracking-widest text-xs block">
              Présence Nationale
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase font-['Space_Grotesk'] tracking-tight">
              Au Service des Praticiens & Laboratoires en Algérie
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center divide-y lg:divide-y-0 lg:divide-x divide-zinc-800">
            <div className="pt-4 lg:pt-0">
              <span className="text-4xl sm:text-5xl font-black text-[#FF6600] font-['Space_Grotesk'] block">
                14+
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 mt-2 block">
                {t('stats_years')}
              </span>
            </div>

            <div className="pt-4 lg:pt-0">
              <span className="text-4xl sm:text-5xl font-black text-[#FF6600] font-['Space_Grotesk'] block">
                58
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 mt-2 block">
                {t('stats_wilayas')}
              </span>
            </div>

            <div className="pt-4 lg:pt-0">
              <span className="text-4xl sm:text-5xl font-black text-[#FF6600] font-['Space_Grotesk'] block">
                500+
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 mt-2 block">
                {t('stats_units')}
              </span>
            </div>

            <div className="pt-4 lg:pt-0">
              <span className="text-4xl sm:text-5xl font-black text-[#FF6600] font-['Space_Grotesk'] block">
                24h
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 mt-2 block">
                Assistance SAV
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK CONTACT BANNER */}
      <section className="pb-20 px-4 sm:px-8 max-w-[1400px] mx-auto">
        <div className="bg-zinc-100 rounded-3xl p-8 sm:p-12 border border-zinc-200/80 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-2 text-center lg:text-left max-w-xl">
            <span className="text-[#FF6600] text-xs font-bold uppercase tracking-wider block">
              Accompagnement & Devis
            </span>
            <h3 className="text-2xl sm:text-3xl font-black uppercase font-['Space_Grotesk'] text-zinc-900">
              Un projet d'équipement ou besoin d'une démonstration ?
            </h3>
            <p className="text-zinc-600 text-sm">
              Nos spécialistes vous conseillent sur le choix des scanners 3D, autoclaves et équipements adaptés à votre structure.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto shrink-0">
            <button
              onClick={() => onRequestQuote()}
              className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-7 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all w-full sm:w-auto text-center cursor-pointer shadow-md"
            >
              Demander un devis
            </button>
            <a
              href="tel:+213698094000"
              className="border border-zinc-300 hover:border-zinc-900 bg-white text-zinc-900 px-7 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all w-full sm:w-auto text-center flex items-center justify-center gap-2"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#FF6600]" />
              <span>+213 698 09 40 00</span>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
};
