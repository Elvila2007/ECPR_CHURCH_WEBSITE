import { useEffect, useState } from 'react';
import { MapPin, Calendar, Target } from 'lucide-react';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { formatDate } from '../../utils/format';
import { useLanguage } from '../../context/LanguageContext';
import { PAGE_IMAGES } from '../../utils/images';

const Projects = () => {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const load = () => {
    setLoading(true);
    const q = category ? `?category=${encodeURIComponent(category)}` : '';
    api.get(`/projects${q}`).then(r => setItems(r.data.items || [])).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [category]);

  const categories = [
    { value: '', label: t('All') },
    { value: 'Social', label: t('Social') },
    { value: 'Education', label: t('Education') },
    { value: 'Medical', label: t('Medical') },
    { value: 'Other', label: t('Other') },
  ];

  return (
    <div>
      <Hero title={t('Development Projects')} subtitle={t('Transforming lives through social, educational, and medical initiatives in Rwanda.')} size="small" image={PAGE_IMAGES.projects} />
      <section className="section-pad bg-white/60">
        <div className="container-page">
          <SectionTitle eyebrow={t('Our Impact')} title={t('Programs & Development Projects')} subtitle={t('ECPR runs development activities that serve communities alongside the proclamation of the Gospel.')} />
          <div className="mb-8 flex flex-wrap gap-2">
            {categories.map((c) => (
              <button key={c.value || 'all'} onClick={() => setCategory(c.value)} className={`rounded-full px-4 py-2 text-sm font-semibold ${category === c.value ? 'bg-navy text-white' : 'bg-lightgrey text-navy hover:bg-gray-200'}`}>{c.label}</button>
            ))}
          </div>
          {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : items.length === 0 ? (
            <div className="card p-8 text-center text-mutedtext">{t('No projects found for this category.')}</div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {items.map((p) => (
                <div key={p._id} className="card card-hover overflow-hidden bg-white/95">
                  {p.image && <img src={p.image} alt={p.title} className="h-56 w-full object-cover" />}
                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-ivory px-3 py-1 text-xs font-semibold text-burgundy">{t(p.category)}</span>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${p.status === 'completed' ? 'bg-green-100 text-green-800' : p.status === 'ongoing' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'}`}>{t(p.status)}</span>
                    </div>
                    <h3 className="mt-3 font-serif text-xl font-bold text-navy">{p.title}</h3>
                    <p className="mt-2 text-sm text-mutedtext">{p.description}</p>
                    <div className="mt-4 space-y-2 text-sm text-mutedtext">
                      {p.location && <p className="flex items-center gap-2"><MapPin size={15} className="text-gold" />{p.location}</p>}
                      {(p.startDate || p.endDate) && <p className="flex items-center gap-2"><Calendar size={15} className="text-gold" />{formatDate(p.startDate)}{p.endDate ? ` - ${formatDate(p.endDate)}` : ''}</p>}
                      {p.beneficiaries && <p className="flex items-center gap-2"><Target size={15} className="text-gold" />{t('Beneficiaries:')} {p.beneficiaries}</p>}
                    </div>
                    {p.objectives && <p className="mt-4 text-sm text-mutedtext"><span className="font-semibold text-navy">{t('Objectives:')}</span> {p.objectives}</p>}
                    {p.impact && <p className="mt-2 text-sm text-mutedtext"><span className="font-semibold text-navy">{t('Impact:')}</span> {p.impact}</p>}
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

export default Projects;
