import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { PAGE_IMAGES } from '../../utils/images';
import { useLanguage } from '../../context/LanguageContext';

const Doctrine = () => {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/doctrine?published=true').then(r => setItems(r.data.items || [])).catch(() => {}).finally(() => setLoading(false)); }, []);

  return (
    <div>
      <Hero title={t('Our Beliefs & Doctrine')} subtitle={t('Rooted in Scripture, guided by faith, and committed to the teachings of Jesus Christ.')} size="small" image={PAGE_IMAGES.doctrine} />
      <section className="section-pad bg-white/60">
        <div className="container-page">
          <SectionTitle eyebrow={t('What We Believe')} title={t('Doctrine of ECPR')} subtitle={t('The following sections summarize the beliefs and teachings of Eglise Chretienne de Pentecote au Rwanda. Content is managed by church administration.')} />
          {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : items.length === 0 ? (
            <div className="card p-8 text-center text-mutedtext">{t('Doctrine content will be published soon.')}</div>
          ) : (
            <div className="space-y-5">
              {items.map((d, idx) => (
                <article key={d._id} className="card p-6 md:p-8 bg-white/95">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-ivory text-burgundy">
                      <BookOpen size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold uppercase tracking-widest text-gold">{t('Section')} {d.sectionNumber || idx + 1}</p>
                      <h3 className="mt-1 font-serif text-2xl font-bold text-navy">{d.title}</h3>
                      <p className="mt-3 whitespace-pre-line leading-relaxed text-mutedtext">{d.content}</p>
                      {d.bibleReferences?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {d.bibleReferences.map((ref, i) => (
                            <span key={i} className="rounded-full bg-lightgrey px-3 py-1 text-xs font-medium text-navy">{ref}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Doctrine;
