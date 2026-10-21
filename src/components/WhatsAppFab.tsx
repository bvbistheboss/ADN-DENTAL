import React, { useState } from 'react';
import { MessageSquare, X, Wrench, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const WhatsAppFab: React.FC = () => {
  const [open, setOpen] = useState(false);

  const SALES_NUM = '213698094000';
  const TECH_NUM = '213698094000';

  const salesUrl = `https://wa.me/${SALES_NUM}?text=${encodeURIComponent('Bonjour ADN Dental, je souhaite obtenir des informations et un devis pour un équipement.')}`;
  const techUrl = `https://wa.me/${TECH_NUM}?text=${encodeURIComponent('Bonjour Support ADN Dental, j\'ai besoin d\'assistance technique pour un équipement.')}`;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            className="mb-3 w-72 bg-[#09090b] border border-zinc-800 rounded-2xl p-4 shadow-2xl text-white space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  ADN WhatsApp Direct
                </span>
              </div>
              <button 
                onClick={() => setOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              Contactez nos conseillers à Alger pour un devis rapide ou une assistance technique.
            </p>

            <div className="space-y-2">
              <a
                href={salesUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-black font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Commercial & Devis</span>
                </div>
                <span className="text-[10px] font-mono opacity-80">+213 698</span>
              </a>

              <a
                href={techUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-between border border-zinc-700 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-[#FF6600]" />
                  <span>Support SAV 58 Wilayas</span>
                </div>
                <span className="text-[10px] font-mono opacity-80">+213 698</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen(!open)}
        className="w-13 h-13 rounded-full bg-[#25D366] text-black shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
        aria-label="Ouvrir WhatsApp"
      >
        {open ? (
          <X className="w-5 h-5 text-black" />
        ) : (
          <MessageSquare className="w-5 h-5 text-black fill-black" />
        )}
      </button>
    </div>
  );
};
