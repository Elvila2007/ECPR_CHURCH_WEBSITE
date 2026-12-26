import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar } from 'lucide-react';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import LoadingSpinner from '../../components/LoadingSpinner';
import Pagination from '../../components/Pagination';
import api from '../../services/api';
import { formatDate, truncate } from '../../utils/format';
import { useLanguage } from '../../context/LanguageContext';
import { PAGE_IMAGES, CARD_IMAGES } from '../../utils/images';

const News = () => {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ published: 'true', page, limit: 9 });
    if (q) params.set('search', q);
    api.get(`/news?${params.toString()}`).then(r => { setItems(r.data.items || []); setPages(r.data.pages || 1); }).catch(() => {}).finally(() => setLoading(false));
  }, [q, page]);

  return (
    <div>
      <Hero title={t('News & Announcements')} subtitle={t('Stay updated with the latest news, announcements, and stories from ECPR.')} size="small" image={PAGE_IMAGES.news} />
      <section className="section-pad bg-white/60">
        <div className="container-page">
          <SectionTitle eyebrow={t('Updates')} title={t('Latest News')} />
          <form onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(search); }} className="mx-auto mb-10 flex w-full max-w-lg gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-mutedtext" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Search news...')} className="input pl-9" />
            </div>
            <button type="submit" className="btn-secondary">{t('Search')}</button>
          </form>
          {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : items.length === 0 ? (
            <div className="card p-8 text-center text-mutedtext">{t('No news articles found.')}</div>
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((n) => (
                  <Link key={n._id} to={`/news/${n.slug || n._id}`} className="card overflow-hidden transition-shadow hover:shadow-md">
                    <img src={n.featuredImage || CARD_IMAGES.news} alt={n.title} className="h-52 w-full object-cover" />
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold uppercase tracking-wide text-burgundy">{n.category ? t(n.category) : t('General')}</span>
                        <span className="flex items-center gap-1 text-mutedtext"><Calendar size={13} /> {formatDate(n.publishedAt || n.createdAt)}</span>
                      </div>
                      <h3 className="mt-2 font-serif text-xl font-bold text-navy">{n.title}</h3>
                      <p className="mt-2 text-sm text-mutedtext">{truncate(n.excerpt || n.content, 130)}</p>
                      <span className="mt-4 inline-block text-sm font-semibold text-burgundy">{t('Read more')}</span>
                    </div>
                  </Link>
                ))}
              </div>
              <Pagination page={page} pages={pages} onChange={setPage} />
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default News;
