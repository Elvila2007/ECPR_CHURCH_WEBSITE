import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const PageNotFound = () => {
  const { t } = useLanguage();
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-ivory px-4">
      <div className="card max-w-lg p-10 text-center">
        <p className="font-serif text-7xl font-bold text-gold">404</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-navy">{t('pageNotFound')}</h1>
        <p className="mt-3 text-mutedtext">{t('pageNotFoundText')}</p>
        <div className="mt-7 flex justify-center gap-3">
          <Link to="/" className="btn-primary"><Home size={16} /> {t('backToHome')}</Link>
          <button onClick={() => window.history.back()} className="btn-outline"><ArrowLeft size={16} /> Back</button>
        </div>
      </div>
    </section>
  );
};

export default PageNotFound;
