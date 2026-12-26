import { useEffect, useState } from 'react';
import { Mail, Phone, User } from 'lucide-react';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { PAGE_IMAGES } from '../../utils/images';

const Leadership = () => {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/leaders?active=true').then(r => setItems(r.data.items || [])).catch(() => {}).finally(() => setLoading(false)); }, []);

  return (
    <div>
      <Hero title={t('Church Leadership')} subtitle={t('Meet the leaders who serve and shepherd the ECPR community.')} size="small" image={PAGE_IMAGES.leadership} />
      <section className="section-pad bg-white/60">
        <div className="container-page">
          <SectionTitle eyebrow={t('Our Leaders')} title={t('Servant Leadership')} subtitle={t('ECPR leadership is committed to serving God and guiding the church with integrity and faith.')} />
          {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : items.length === 0 ? (
            <div className="card p-8 text-center text-mutedtext">{t('Leadership profiles will be published soon.')}</div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((l) => (
                <div key={l._id} className="card card-hover overflow-hidden bg-white/95">
                  <div className="h-72 bg-lightgrey">
                    {l.image ? <img src={l.image} alt={l.fullName} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-navy/30"><User size={72} /></div>}
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-widest text-burgundy">{l.position}</p>
                    <h3 className="mt-1 font-serif text-xl font-bold text-navy">{l.fullName}</h3>
                    {l.biography && <p className="mt-3 text-sm text-mutedtext">{l.biography}</p>}
                    {l.responsibilities && <p className="mt-3 text-sm text-mutedtext"><span className="font-semibold text-navy">{t('Responsibilities:')}</span> {l.responsibilities}</p>}
                    <div className="mt-4 space-y-1 text-sm text-mutedtext">
                      {l.contactEmail && <p className="flex items-center gap-2"><Mail size={14} className="text-gold" /> {l.contactEmail}</p>}
                      {l.phone && <p className="flex items-center gap-2"><Phone size={14} className="text-gold" /> {l.phone}</p>}
                    </div>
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

export default Leadership;
