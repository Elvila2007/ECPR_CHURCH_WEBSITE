import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Heart, ArrowUp, Download, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePWA } from '../hooks/usePWA';

const FloatingActions = () => {
  const { t } = useLanguage();
  const [showTop, setShowTop] = useState(false);
  const { isInstallable, install } = usePWA();

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="no-print fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {isInstallable && (
        <button onClick={install} className="flex items-center gap-2 rounded-full bg-navy px-3 py-2 text-xs font-semibold text-white shadow-lg transition hover:bg-[#1d2f57]" title={t('installApp')}>
          <Download size={15} className="text-gold" /> {t('installApp')}
        </button>
      )}
      {showTop && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label={t('scrollToTop')} className="rounded-full border border-gold/40 bg-white p-3 text-navy shadow-lg transition hover:bg-gold">
          <ArrowUp size={18} />
        </button>
      )}
      <Link to="/prayer-request" aria-label={t('quickPrayer')} title={t('quickPrayer')} className="rounded-full border border-white/20 bg-burgundy p-3 text-white shadow-lg transition hover:scale-105">
        <Sparkles size={18} />
      </Link>
      <Link to="/donate" aria-label={t('giveNow')} title={t('giveNow')} className="flex items-center gap-2 rounded-full bg-gold px-4 py-3 text-sm font-bold text-navy shadow-lg transition hover:scale-105 hover:bg-[#b8924f]">
        <Heart size={18} /> <span className="hidden sm:inline">{t('giveNow')}</span>
      </Link>
      <a href="https://wa.me/250788755683" target="_blank" rel="noreferrer" aria-label={t('whatsappUs')} title={t('whatsappUs')} className="flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-105">
        <MessageCircle size={18} /> <span className="hidden sm:inline">{t('whatsappUs')}</span>
      </a>
    </div>
  );
};

export default FloatingActions;
