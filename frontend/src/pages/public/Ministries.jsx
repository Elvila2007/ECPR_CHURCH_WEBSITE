import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { PAGE_IMAGES, CARD_IMAGES } from '../../utils/images';

const Ministries = () => {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/ministries?status=published').then(r => setItems(r.data.items || [])).catch(() => {}).finally(() => setLoading(false)); }, []);

  return (
    <div>
      <Hero title={t('Church Ministries')} subtitle={t('Serving God and people through dedicated ministries that build faith and community.')} size="small" image={PAGE_IMAGES.ministries} />
      <section className="section-pad bg-white/60">
        <div className="container-page">
          <SectionTitle eyebrow={t('Get Involved')} title={t('Church Ministries')} subtitle={t('Each ministry plays a vital role in the life and mission of ECPR.')} />
          {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : items.length === 0 ? (
            <div className="card p-8 text-center text-mutedtext">{t('Ministry information will be published soon.')}</div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((m) => (
                <div key={m._id} className="card card-hover overflow-hidden bg-white/95">
                  <img src={m.image || CARD_IMAGES.ministry} alt={m.name} className="h-52 w-full object-cover" />
                  <div className="p-5">
                    <h3 className="font-serif text-xl font-bold text-navy">{m.name}</h3>
                    <p className="mt-2 text-sm text-mutedtext">{m.description}</p>
                    {m.leader && <p className="mt-3 flex items-center gap-2 text-sm text-navy"><Users size={15} className="text-gold" /> <span className="font-medium">{t('Leader:')}</span> {m.leader}</p>}
                    {m.activities?.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-burgundy">{t('Activities')}</p>
                        <ul className="mt-2 space-y-1">
                          {m.activities.map((a, i) => <li key={i} className="flex gap-2 text-sm text-mutedtext"><span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gold" />{a}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Ministries;
