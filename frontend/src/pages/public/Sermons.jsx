import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Play, Headphones, FileText, BookOpen, Eye, X } from 'lucide-react';
import Hero from '../../components/Hero';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { formatDate } from '../../utils/format';
import { PAGE_IMAGES } from '../../utils/images';
import { useLanguage } from '../../context/LanguageContext';
import usePageMeta from '../../hooks/usePageMeta';

const isAudio = (url = '') => /\.(mp3|m4a|wav|ogg|aac)(\?|$)/i.test(url);

const Sermons = () => {
  const { t } = useLanguage();
  usePageMeta(t('sermons'), 'Watch and listen to ECPR sermons, teachings, and biblical studies.');
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [facets, setFacets] = useState({ series: [], speakers: [] });
  const [search, setSearch] = useState('');
  const [series, setSeries] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/sermons/facets').then((r) => setFacets(r.data.items || { series: [], speakers: [] })).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams({ published: 'true' });
    if (search) q.set('search', search);
    if (series) q.set('series', series);
    if (speaker) q.set('speaker', speaker);
    api.get(`/sermons?${q.toString()}`)
      .then((r) => setItems(r.data.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, series, speaker]);

  useEffect(() => {
    const id = params.get('id');
    if (!id) return;
    api.get(`/sermons/${id}`).then((r) => setSelected(r.data.item)).catch(() => {});
  }, [params]);

  const open = (item) => {
    setSelected(item);
    setParams({ id: item._id });
    api.get(`/sermons/${item._id}`).then((r) => setSelected(r.data.item)).catch(() => {});
  };

  const close = () => { setSelected(null); setParams({}); };

  return (
    <div>
      <Hero title={t('sermons')} subtitle={t('latestSermon')} size="small" image={PAGE_IMAGES.sermons} />
      <section className="section-pad bg-white/60">
        <div className="container-page">
          <div className="card mb-8 grid gap-3 p-4 sm:grid-cols-[1.5fr_1fr_1fr]">
            <div className="relative">
              <Search size={17} className="absolute left-3 top-3 text-mutedtext" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('searchPlaceholder')} className="input pl-9" />
            </div>
            <select value={series} onChange={(e) => setSeries(e.target.value)} className="input">
              <option value="">{t('series')} · {t('All')}</option>
              {facets.series.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={speaker} onChange={(e) => setSpeaker(e.target.value)} className="input">
              <option value="">{t('speaker')} · {t('All')}</option>
              {facets.speakers.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {loading ? <div className="flex justify-center py-12"><LoadingSpinner /></div> : items.length === 0 ? (
            <div className="card p-10 text-center text-mutedtext">{t('noResults')}</div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((s) => (
                <div key={s._id} className="card card-hover reveal overflow-hidden group">
                  <button onClick={() => open(s)} className="relative block h-48 w-full overflow-hidden bg-navy text-left">
                    {s.thumbnail ? <img src={s.thumbnail} alt={s.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="h-full w-full bg-gradient-to-br from-navy to-burgundy" />}
                    <div className="absolute inset-0 bg-navy/30 transition group-hover:bg-navy/45" />
                    <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{s.series || t('sermons')}</span>
                    <span className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-gold text-navy shadow-lg transition group-hover:scale-110">
                      {s.mediaType === 'audio' ? <Headphones size={20} /> : <Play size={20} fill="currentColor" />}
                    </span>
                  </button>
                  <div className="p-5">
                    <h3 className="font-serif text-lg font-bold text-navy">{s.title}</h3>
                    <p className="mt-1 text-xs font-semibold text-burgundy">{s.scripture || s.series}</p>
                    <p className="mt-1 text-xs text-mutedtext">{s.speaker} · {formatDate(s.preachedAt)}{s.duration ? ` · ${s.duration}` : ''}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-mutedtext">{s.description}</p>
                    <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-mutedtext">
                      <span className="inline-flex items-center gap-1"><Eye size={13} /> {s.views || 0} {t('views')}</span>
                      <button onClick={() => open(s)} className="font-semibold text-burgundy hover:text-navy">{t('listenNow')} →</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal open={!!selected} onClose={close} title={selected?.title || t('sermons')} maxWidth="max-w-3xl">
        {selected && (
          <div>
            {selected.mediaUrl ? (
              isAudio(selected.mediaUrl) ? (
                <audio controls src={selected.mediaUrl} className="w-full" />
              ) : /\.(mp4|webm|ogg|mov)(\?|$)/i.test(selected.mediaUrl) ? (
                <video controls poster={selected.thumbnail} className="aspect-video w-full rounded-lg bg-black"><source src={selected.mediaUrl} /></video>
              ) : (
                <iframe src={selected.mediaUrl} title={selected.title} className="aspect-video w-full rounded-lg" allow="autoplay; encrypted-media" allowFullScreen />
              )
            ) : selected.thumbnail ? (
              <img src={selected.thumbnail} alt={selected.title} className="w-full rounded-lg object-cover" />
            ) : null}
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-burgundy">
              {selected.series && <span className="rounded-full bg-ivory px-3 py-1"><BookOpen size={12} className="mr-1 inline" />{selected.series}</span>}
              {selected.scripture && <span className="rounded-full bg-ivory px-3 py-1">{selected.scripture}</span>}
              {selected.speaker && <span className="rounded-full bg-ivory px-3 py-1">{selected.speaker}</span>}
              {selected.duration && <span className="rounded-full bg-ivory px-3 py-1">{selected.duration}</span>}
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-mutedtext">{selected.description}</p>
            {selected.notesUrl && <a href={selected.notesUrl} target="_blank" rel="noreferrer" className="btn-outline mt-5 text-sm"><FileText size={16} /> {t('sermonNotes')}</a>}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Sermons;
