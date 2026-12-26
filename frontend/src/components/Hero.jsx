import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const Hero = ({ title, subtitle, image, primaryAction, secondaryAction, overlay = true, size = 'large' }) => {
  const { t } = useLanguage();
  const height = size === 'large' ? 'min-h-[62vh]' : 'min-h-[34vh]';
  return (
    <section className={`relative flex ${height} items-center overflow-hidden bg-navy text-white`}>
      {image && <img src={image} alt={title} className="absolute inset-0 h-full w-full object-cover scale-[1.02]" />}
      {image && overlay && <div className="absolute inset-0 page-hero-overlay" />}
      {!image && <div className="absolute inset-0 bg-gradient-to-br from-navy via-[#1a2d52] to-burgundy" />}
      <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold/10 blur-2xl" />
      <div className="absolute -left-10 bottom-0 h-48 w-48 rounded-full bg-white/5 blur-2xl" />
      <div className="container-page relative z-10 py-16">
        <div className="max-w-3xl">
          <p className="mb-3 inline-flex items-center rounded-full border border-gold/40 bg-black/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-gold">{t('Eglise Chretienne de Pentecote au Rwanda')}</p>
          <h1 className="font-serif text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">{title}</h1>
          {subtitle && <p className="mt-5 max-w-2xl text-lg text-gray-100/95 md:text-xl leading-relaxed">{subtitle}</p>}
          <div className="mt-8 flex flex-wrap gap-4">
            {primaryAction && <Link to={primaryAction.to} className="btn-primary">{primaryAction.label}</Link>}
            {secondaryAction && <Link to={secondaryAction.to} className="btn-outline border-white/90 text-white hover:bg-white hover:text-navy">{secondaryAction.label}</Link>}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
