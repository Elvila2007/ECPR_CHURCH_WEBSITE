import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CalendarDays, User, ArrowLeft } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { formatDate } from '../../utils/format';
import { useLanguage } from '../../context/LanguageContext';

const NewsDetails = () => {
  const { t } = useLanguage();
  const { slug } = useParams();
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`/news/${slug}`).then(r => setNews(r.data.item)).catch(() => setError(t('News article not found'))).finally(() => setLoading(false)); }, [slug, t]);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;
  if (error || !news) return <div className="container-page py-20 text-center"><p className="text-danger">{error || t('Not found')}</p><Link to="/news" className="btn-secondary mt-4">{t('Back to News')}</Link></div>;

  return (
    <div>
      <section className="bg-navy py-16 text-white">
        <div className="container-page max-w-4xl">
          <Link to="/news" className="inline-flex items-center gap-2 text-sm text-gold hover:underline"><ArrowLeft size={16} /> {t('Back to News')}</Link>
          <p className="mt-4 text-sm font-bold uppercase tracking-widest text-gold">{news.category ? t(news.category) : t('News')}</p>
          <h1 className="mt-2 font-serif text-4xl font-bold">{news.title}</h1>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-200">
            <span className="inline-flex items-center gap-2"><CalendarDays size={15} /> {formatDate(news.publishedAt || news.createdAt)}</span>
            <span className="inline-flex items-center gap-2"><User size={15} /> {news.author?.name || t('ECPR Admin')}</span>
          </div>
        </div>
      </section>
      <section className="section-pad bg-white">
        <div className="container-page max-w-4xl">
          {news.featuredImage && <img src={news.featuredImage} alt={news.title} className="mb-8 w-full rounded-lg object-cover shadow-soft max-h-[460px]" />}
          <article className="whitespace-pre-line text-mutedtext leading-relaxed text-[17px]">{news.content}</article>
        </div>
      </section>
    </div>
  );
};

export default NewsDetails;
