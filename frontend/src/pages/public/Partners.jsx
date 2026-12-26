import { useEffect, useState } from 'react';
import { Globe, Handshake } from 'lucide-react';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { PAGE_IMAGES } from '../../utils/images';

const Partners = () => {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/partners?active=true').then(r => setItems(r.data.items || [])).catch(() => {}).finally(() => setLoading(false)); }, []);

  const display = items.length ? items : [
    { _id: 's1', name: 'Salt and Light International', description: t('A valued partner supporting the mission and outreach of ECPR.'), website: '' },
    { _id: 's2', name: 'FHPO', description: t('A valued partner supporting development and community initiatives.'), website: '' },
  ];

  return (
    <div>
      <Hero title={t('Our Partners')} subtitle={t('We thank our partners for walking with ECPR in ministry and community development.')} size="small" image={PAGE_IMAGES.partners} />
      <section className="section-pad bg-white/60">
        <div className="container-page">
          <SectionTitle eyebrow={t('Partnership')} title={t('Together for the Gospel and Development')} subtitle={t('ECPR collaborates with partners to strengthen ministry impact and serve communities in Rwanda.')} />
          {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : (
            <div className="grid gap-6 md:grid-cols-2">
              {display.map((p) => (
                <div key={p._id} className="card card-hover p-6 bg-white/95">
                  <div className="flex items-start gap-4">
                    <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-ivory text-burgundy">
                      {p.logo ? <img src={p.logo} alt={p.name} className="h-full w-full rounded-full object-cover" /> : <Handshake size={28} />}
                    </div>
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-navy">{p.name}</h3>
                      <p className="mt-2 text-mutedtext">{p.description || t('Partner information will be updated by the church administration.')}</p>
                      {p.website && (
                        <a href={p.website.startsWith('http') ? p.website : `https://${p.website}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-burgundy hover:text-navy">
                          <Globe size={15} /> {t('Visit website')}
                        </a>
                      )}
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

export default Partners;
