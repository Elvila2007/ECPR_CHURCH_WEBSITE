import { useEffect, useState } from 'react';
import Hero from '../../components/Hero';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { PAGE_IMAGES } from '../../utils/images';

const isVideoUrl = (url) => /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(url || '') || (url || '').includes('/video/upload/');

const Gallery = () => {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const q = category ? `?category=${encodeURIComponent(category)}` : '';
    api.get(`/gallery${q}`).then(r => setItems(r.data.items || [])).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [category]);
  useEffect(() => { api.get('/gallery/categories').then(r => setCategories(r.data.items || [])).catch(() => {}); }, []);

  return (
    <div>
      <Hero title={t('Photo & Video Gallery')} subtitle={t('Moments of worship, fellowship, and community service at ECPR.')} image={PAGE_IMAGES.gallery} size="small" />
      <section className="section-pad bg-white/60">
        <div className="container-page">
          <div className="mb-8 flex flex-wrap items-center gap-3">
            <button onClick={() => setCategory('')} className={`rounded-full px-4 py-2 text-sm font-medium ${!category ? 'bg-navy text-white' : 'bg-lightgrey text-navy hover:bg-gray-200'}`}>{t('All')}</button>
            {categories.map(c => <button key={c} onClick={() => setCategory(c)} className={`rounded-full px-4 py-2 text-sm font-medium ${category===c ? 'bg-navy text-white' : 'bg-lightgrey text-navy hover:bg-gray-200'}`}>{t(c)}</button>)}
          </div>
          {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : items.length === 0 ? <div className="card p-8 text-center text-mutedtext">{t('No gallery items yet.')}</div> : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map(item => {
                const video = item.mediaType === 'video' || isVideoUrl(item.mediaUrl);
                return (
                  <div key={item._id} className="card card-hover overflow-hidden bg-white/95">
                    {video ? (
                      <video controls preload="metadata" className="h-64 w-full bg-black">
                        <source src={item.mediaUrl} />
                        {t('Your browser does not support the video tag.')}
                      </video>
                    ) : (
                      <button className="block w-full" onClick={() => setSelected(item)}>
                        <img src={item.mediaUrl} alt={item.title} className="h-64 w-full object-cover transition-transform duration-300 hover:scale-[1.02]" />
                      </button>
                    )}
                    <div className="p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-burgundy">{item.category ? t(item.category) : ''}</p>
                      <h3 className="mt-1 font-semibold text-navy">{item.title}</h3>
                      {item.description && <p className="mt-1 text-sm text-mutedtext">{item.description}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.title || t('Image')}>
        {selected && <img src={selected.mediaUrl} alt={selected.title} className="max-h-[70vh] w-full rounded object-contain" />}
      </Modal>
    </div>
  );
};

export default Gallery;
