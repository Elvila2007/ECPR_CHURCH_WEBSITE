import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Search } from 'lucide-react';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { formatDate } from '../../utils/format';
import { useLanguage } from '../../context/LanguageContext';
import { PAGE_IMAGES, CARD_IMAGES } from '../../utils/images';

const Events = () => {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (tab === 'upcoming') params.set('upcoming', 'true');
    if (tab === 'past') params.set('past', 'true');
    if (q) params.set('search', q);
    api.get(`/events?${params.toString()}`).then(r => setItems(r.data.items || [])).catch(() => {}).finally(() => setLoading(false));
  }, [tab, q]);

  const tabs = [
    { key: 'upcoming', label: t('Upcoming') },
    { key: 'past', label: t('Past') },
    { key: 'all', label: t('All') },
  ];

  return (
    <div>
      <Hero title={t('Church Events')} subtitle={t('Stay connected with worship services, gatherings, and community activities.')} size="small" image={PAGE_IMAGES.events} />
      <section className="section-pad bg-white/60">
        <div className="container-page">
          <SectionTitle eyebrow={t('Gather With Us')} title={t('Events & Activities')} />
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-2">
              {tabs.map(tabItem => (
                <button key={tabItem.key} onClick={() => setTab(tabItem.key)} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab===tabItem.key ? 'bg-navy text-white' : 'bg-lightgrey text-navy hover:bg-gray-200'}`}>{tabItem.label}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); setQ(search); }} className="flex w-full max-w-sm gap-2">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-mutedtext" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Search events...')} className="input pl-9" />
              </div>
              <button type="submit" className="btn-secondary py-2">{t('Search')}</button>
            </form>
          </div>
          {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : items.length === 0 ? (
            <div className="card p-8 text-center text-mutedtext">{t('No events found.')}</div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((ev) => (
                <Link key={ev._id} to={`/events/${ev._id}`} className="card overflow-hidden transition-shadow hover:shadow-md">
                  <img src={ev.image || CARD_IMAGES.event} alt={ev.title} className="h-48 w-full object-cover" />
                  <div className="p-5">
                    <div className="mb-2 flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ev.status === 'upcoming' ? 'bg-green-100 text-green-800' : ev.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>{t(ev.status)}</span>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-navy">{ev.title}</h3>
                    <p className="mt-2 text-sm text-mutedtext">{ev.description?.slice(0, 100)}{ev.description?.length > 100 ? '...' : ''}</p>
                    <div className="mt-4 space-y-1 text-sm text-mutedtext">
                      <p className="flex items-center gap-2"><Clock size={14} className="text-gold" />{formatDate(ev.eventDate)}{ev.startTime ? ` ? ${ev.startTime}` : ''}{ev.endTime ? ` - ${ev.endTime}` : ''}</p>
                      <p className="flex items-center gap-2"><MapPin size={14} className="text-gold" />{ev.location || t('Location to be announced')}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Events;
