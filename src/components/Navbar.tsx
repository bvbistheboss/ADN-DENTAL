import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Menu, X, PhoneCall, Globe, ChevronDown, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  onRequestQuote: (productName?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onRequestQuote }) => {
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  // Streamlined 5 essential navigation destinations
  const navLinks = [
    { path: '/catalog', label: t('nav_catalog') },
    { path: '/courses', label: t('nav_courses') },
    { path: '/support', label: t('nav_tech') },
    { path: '/news', label: t('nav_news') },
    { path: '/contact', label: t('nav_contact') },
  ];

  const languages = [
    { code: 'fr', name: 'Français', label: 'FR' },
    { code: 'en', name: 'English', label: 'EN' },
    { code: 'ar', name: 'العربية', label: 'عربي' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#09090b]/95 backdrop-blur-md border-b border-zinc-800/80 h-20 transition-all">
      <div className="max-w-[1400px] mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-4">
        
        {/* Zone 1: Brand Wordmark */}
        <Link 
          to="/" 
          className="flex items-center gap-2 group shrink-0"
        >
          <div className="text-2xl font-black tracking-tight text-white uppercase font-['Space_Grotesk']">
            <span>ADN</span>
            <span className="text-[#FF6600] group-hover:brightness-125 transition-all">DENTAL</span>
          </div>
          <span className="hidden sm:inline-block text-[9px] font-bold uppercase tracking-widest text-zinc-400 border-l border-zinc-700 pl-2">
            Algérie
          </span>
        </Link>

        {/* Zone 2: Streamlined Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`text-xs font-bold uppercase tracking-wider transition-colors py-2 relative ${
                  active ? 'text-[#FF6600]' : 'text-zinc-300 hover:text-white'
                }`}
              >
                {link.label}
                {active && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF6600] rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Language & Primary CTA */}
        <div className="hidden lg:flex items-center gap-3">
          
          {/* Minimalist Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-zinc-700 hover:border-zinc-500 text-zinc-200 text-xs font-bold transition-all bg-zinc-900/80"
              aria-label="Change Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#FF6600]" />
              <span className="uppercase text-[11px]">{language}</span>
              <ChevronDown className="w-3 h-3 text-zinc-400" />
            </button>

            <AnimatePresence>
              {langDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 mt-2 w-32 bg-[#121214] border border-zinc-800 rounded-xl shadow-2xl p-1 z-50 overflow-hidden"
                >
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLanguage(l.code as any);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                        language === l.code
                          ? 'bg-[#FF6600] text-white'
                          : 'text-zinc-300 hover:bg-zinc-800'
                      }`}
                    >
                      <span>{l.name}</span>
                      <span className="text-[10px] uppercase font-mono opacity-70">{l.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Quote CTA */}
          <button
            onClick={() => onRequestQuote()}
            className="flex items-center gap-2 bg-[#FF6600] text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-[#ff771c] hover:shadow-lg transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('hero_quote')}</span>
          </button>
        </div>

        {/* Mobile Menu Trigger & Language shortcut */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            onClick={() => setLanguage(language === 'fr' ? 'en' : language === 'en' ? 'ar' : 'fr')}
            className="px-2.5 py-1.5 rounded-full border border-zinc-700 text-zinc-200 text-xs font-bold uppercase text-[#FF6600] bg-zinc-900"
            title="Switch Language"
          >
            {language}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-zinc-200 hover:text-white transition-colors"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#09090b] border-b border-zinc-800 overflow-hidden px-6 py-6 shadow-2xl"
          >
            <div className="flex flex-col gap-2">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm font-bold uppercase tracking-wider py-2.5 border-b border-zinc-800/60 ${
                  isActive('/') && location.pathname === '/' ? 'text-[#FF6600]' : 'text-zinc-200'
                }`}
              >
                {t('nav_home')}
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-sm font-bold uppercase tracking-wider py-2.5 border-b border-zinc-800/60 ${
                    isActive(link.path) ? 'text-[#FF6600]' : 'text-zinc-200'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <div className="pt-4 flex flex-col gap-3">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onRequestQuote();
                  }}
                  className="w-full bg-[#FF6600] text-white py-3 rounded-full font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {t('hero_quote')}
                </button>

                <a
                  href="tel:+213698094000"
                  className="w-full border border-zinc-700 hover:border-zinc-500 text-zinc-200 py-3 rounded-full font-bold text-xs flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 text-[#FF6600]" />
                  +213 698 09 40 00
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
