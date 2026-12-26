import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const HeroSlider = ({ slides, fallback }) => {
  const { t } = useLanguage();
  const list = slides?.length ? slides : [fallback];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (list.length < 2 || paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % list.length), 6500);
    return () => clearInterval(timer);
  }, [list.length, paused]);

  const current = list[index] || fallback;
  return (
    <section
      className="relative flex min-h-[64vh] items-center overflow-hidden bg-navy text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="ECPR highlights"
    >
      {list.map((s, i) => (
        <img
          key={i}
          src={s.image}
          alt={s.title}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${i === index ? 'opacity-100 animate-ken-burns' : 'opacity-0'}`}
        />
      ))}
      <div className="absolute inset-0 page-hero-overlay" />
      <div className="absolute inset-0 hero-pattern opacity-40" />
      <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-gold/10 blur-3xl animate-float" />
      <div className="container-page relative z-10 py-20">
        <div key={index} className="max-w-3xl animate-fade-slide">
            <p className="mb-4 inline-flex items-center rounded-full border border-gold/40 bg-black/20 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-gold backdrop-blur">
              {t(current.eyebrow || 'Eglise Chretienne de Pentecote au Rwanda')}
            </p>
            <h1 className="font-serif text-4xl font-bold leading-tight drop-shadow-md md:text-5xl lg:text-6xl">{t(current.title)}</h1>
            {current.subtitle && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-gray-100/95 md:text-xl">{t(current.subtitle)}</p>}
            <div className="mt-8 flex flex-wrap gap-4">
              {current.primaryLabel && <Link to={current.primaryTo || '/about'} className="btn-primary">{t(current.primaryLabel)} <ArrowRight size={16} /></Link>}
              {current.secondaryLabel && <Link to={current.secondaryTo || '/events'} className="btn-outline border-white/90 text-white hover:bg-white hover:text-navy">{t(current.secondaryLabel)}</Link>}
            </div>
        </div>
      </div>
      {list.length > 1 && (
        <div className="absolute bottom-6 left-0 right-0 z-20">
          <div className="container-page flex items-center justify-between">
            <div className="flex items-center gap-2">
              {list.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${i === index ? 'w-10 bg-gold' : 'w-4 bg-white/40 hover:bg-white/70'}`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setIndex((i) => (i - 1 + list.length) % list.length)} aria-label="Previous slide" className="rounded-full border border-white/30 bg-black/20 p-2 text-white backdrop-blur hover:border-gold hover:text-gold"><ChevronLeft size={18} /></button>
              <button onClick={() => setIndex((i) => (i + 1) % list.length)} aria-label="Next slide" className="rounded-full border border-white/30 bg-black/20 p-2 text-white backdrop-blur hover:border-gold hover:text-gold"><ChevronRight size={18} /></button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default HeroSlider;
