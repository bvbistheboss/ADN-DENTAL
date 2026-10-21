import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight, Sparkles } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onRequestQuote: (productName: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onRequestQuote }) => {
  const { t } = useLanguage();

  return (
    <div className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col group">
      
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-zinc-100 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />

        {/* Brand Badge */}
        <div className="absolute top-3 left-3 bg-zinc-900/90 backdrop-blur-sm text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md font-['Space_Grotesk']">
          {product.brand}
        </div>

        {/* Featured Tag */}
        {product.isFeatured && (
          <div className="absolute top-3 right-3 bg-[#FF6600] text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-sm flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" />
            <span>Phare</span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF6600] block">
            {product.categoryLabel}
          </span>
          <h3 className="text-lg font-black uppercase text-zinc-900 tracking-tight font-['Space_Grotesk'] leading-snug group-hover:text-[#FF6600] transition-colors line-clamp-1">
            {product.name}
          </h3>
          <p className="text-zinc-500 text-xs line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Key Specs Preview (Clean 1-line or 2 pills) */}
        {product.specs && product.specs.length > 0 && (
          <div className="pt-2 border-t border-zinc-100 flex items-center gap-2 text-[10px] text-zinc-600 font-medium overflow-hidden">
            <span className="truncate">
              {product.specs[0].label}: <strong className="text-zinc-800">{product.specs[0].value}</strong>
            </span>
            {product.specs[1] && (
              <>
                <span className="text-zinc-300">•</span>
                <span className="truncate">
                  {product.specs[1].label}: <strong className="text-zinc-800">{product.specs[1].value}</strong>
                </span>
              </>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="pt-1 flex items-center gap-2">
          <Link
            to={`/product/${product.id}`}
            className="flex-1 bg-zinc-900 hover:bg-[#FF6600] text-white py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Détails</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={() => onRequestQuote(product.name)}
            className="px-3 py-2.5 border border-zinc-200 hover:border-[#FF6600] text-zinc-700 hover:text-[#FF6600] rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            title={t('btn_quote')}
          >
            Devis
          </button>
        </div>

      </div>
    </div>
  );
};
