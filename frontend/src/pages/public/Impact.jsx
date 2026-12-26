import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, HeartHandshake, FolderKanban, Users, BadgeDollarSign, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import ShareButtons from '../../components/ShareButtons';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { useCountUp } from '../../hooks/useReveal';
import { useLanguage } from '../../context/LanguageContext';
import usePageMeta from '../../hooks/usePageMeta';
import { PAGE_IMAGES } from '../../utils/images';

const Metric = ({ value, suffix = '', label, icon: Icon }) => {
  const [count, ref] = useCountUp(value);
  return (
    <div ref={ref} className="card card-hover flex items-center gap-4 p-5">
      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-ivory text-burgundy"><Icon size={22} /></div>
      <div>
        <p className="font-serif text-2xl font-bold text-navy">{count.toLocaleString()}{suffix}</p>
        <p className="text-xs font-semibold uppercase tracking-wider text-mutedtext">{label}</p>
      </div>
    </div>
  );
};

const Impact = () => {
  const { t } = useLanguage();
  usePageMeta(t('impactTitle'), 'Explore ECPR projects, beneficiaries, budgets, and transparent community impact in Rwanda.');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/impact/public').then((r) => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const downloadReport = () => {
    const doc = new jsPDF();
    const s = data?.summary || {};
    doc.setFillColor(20, 33, 61);
    doc.rect(0, 0, 210, 44, 'F');
    doc.setTextColor(198, 161, 91);
    doc.setFontSize(20);
    doc.text('ECPR · Community Impact Report', 16, 22);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(`Generated ${new Date().toLocaleDateString()} · Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL)`, 16, 33);
    doc.setTextColor(37, 43, 54);
    doc.setFontSize(12);
    doc.text('Summary', 16, 58);
    autoTable(doc, {
      startY: 63,
      head: [['Indicator', 'Value']],
      body: [
        ['Total projects', s.projects || 0],
        ['Active projects', s.activeProjects || 0],
        ['Completed projects', s.completedProjects || 0],
        ['Lives reached', s.beneficiaries || 0],
        ['Budget (RWF)', (s.budget || 0).toLocaleString()],
        ['Spent (RWF)', (s.spent || 0).toLocaleString()],
        ['Support received (RWF)', (s.amountReceived || 0).toLocaleString()],
        ['Recorded gifts', s.donationCount || 0],
        ['Sermons published', s.sermons || 0],
      ],
    });
    doc.text('Development Projects', 16, doc.lastAutoTable.finalY + 14);
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 19,
      head: [['Project', 'Category', 'Status', 'Beneficiaries', 'Budget', 'Spent']],
      body: (data?.items || []).map((p) => [
        p.title, p.category, p.status, p.beneficiariesCount || 0,
        (p.budget || 0).toLocaleString(), (p.spent || 0).toLocaleString(),
      ]),
    });
    doc.save('ECPR-Impact-Report.pdf');
  };

  const summary = data?.summary || {};
  return (
    <div>
      <Hero title={t('impactTitle')} subtitle={t('impactSubtitle')} size="small" image={PAGE_IMAGES.impact} />
      <section className="section-pad bg-white/60">
        <div className="container-page">
          <SectionTitle eyebrow={t('ourImpact')} title={t('impactTitle')} subtitle={t('impactSubtitle')} />

          {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Metric value={summary.beneficiaries || 1200} suffix="+" label={t('totalBeneficiaries')} icon={Users} />
                <Metric value={summary.projects || 6} label={t('totalProjects')} icon={FolderKanban} />
                <Metric value={summary.amountReceived || 0} label={t('totalReceived')} icon={BadgeDollarSign} />
                <Metric value={summary.completedProjects || 2} label={t('completedProjects')} icon={CheckCircle2} />
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gold/40 bg-navy p-5 text-white">
                <div>
                  <p className="text-sm font-bold uppercase tracking-widest text-gold">{t('impact')}</p>
                  <p className="mt-1 text-sm text-gray-200">{t('transparentImpact')}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button onClick={downloadReport} className="btn-primary text-sm"><Download size={16} /> {t('downloadReport')}</button>
                  <Link to="/donate" className="btn-outline border-white/80 text-white text-sm hover:bg-white hover:text-navy"><HeartHandshake size={16} /> {t('supportMission')}</Link>
                </div>
              </div>

              <div className="mt-12">
                <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
                  <SectionTitle eyebrow={t('projects')} title={t('ourProjects')} align="left" />
                  <ShareButtons title={t('impactTitle')} />
                </div>
                {(data?.items || []).length === 0 ? (
                  <div className="card p-10 text-center text-mutedtext">{t('noProjects')}</div>
                ) : (
                  <div className="grid gap-6 lg:grid-cols-2">
                    {(data.items || []).map((p) => {
                      const pct = p.budget > 0 ? Math.min(100, Math.round((p.spent / p.budget) * 100)) : 0;
                      return (
                        <article key={p._id} className="card card-hover reveal overflow-hidden">
                          {p.image && <img src={p.image} alt={p.title} className="h-52 w-full object-cover" />}
                          <div className="p-6">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="rounded-full bg-ivory px-3 py-1 font-bold uppercase tracking-wider text-burgundy">{p.category}</span>
                              <span className={`rounded-full px-3 py-1 font-semibold ${p.status === 'completed' ? 'bg-success/10 text-success' : p.status === 'ongoing' ? 'bg-gold/20 text-navy' : 'bg-lightgrey text-mutedtext'}`}>{p.status}</span>
                            </div>
                            <h3 className="mt-3 font-serif text-xl font-bold text-navy">{p.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-mutedtext">{p.description}</p>
                            <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-ivory/70 p-3 text-xs">
                              <div><p className="text-mutedtext">{t('Beneficiaries:')}</p><p className="font-bold text-navy">{p.beneficiariesCount || p.beneficiaries || '—'}</p></div>
                              <div><p className="text-mutedtext">{t('Location')}</p><p className="font-bold text-navy">{p.location || 'Rwanda'}</p></div>
                            </div>
                            {p.budget > 0 && (
                              <div className="mt-4">
                                <div className="flex justify-between text-xs font-semibold text-navy">
                                  <span>{t('projectProgress')}</span>
                                  <span>{pct}%</span>
                                </div>
                                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-lightgrey"><div className="progress-shimmer h-full" style={{ width: `${pct}%` }} /></div>
                                <p className="mt-1 text-[11px] text-mutedtext">{t('spent')}: {Number(p.spent || 0).toLocaleString()} / {t('budget')}: {Number(p.budget).toLocaleString()} RWF</p>
                              </div>
                            )}
                            {(p.beforeImage || p.afterImage) && (
                              <div className="mt-4 grid grid-cols-2 gap-2">
                                {p.beforeImage && <div><p className="mb-1 text-[10px] font-bold uppercase text-mutedtext">{t('before')}</p><img src={p.beforeImage} alt="Before" className="h-28 w-full rounded object-cover" /></div>}
                                {p.afterImage && <div><p className="mb-1 text-[10px] font-bold uppercase text-mutedtext">{t('after')}</p><img src={p.afterImage} alt="After" className="h-28 w-full rounded object-cover" /></div>}
                              </div>
                            )}
                            {(p.achievements || p.impact) && (
                              <div className="mt-4 border-t pt-3 text-xs text-mutedtext">
                                {p.impact && <p><strong className="text-navy">{t('Impact:')}</strong> {p.impact}</p>}
                                {p.achievements && <p className="mt-1"><strong className="text-navy">{t('Achievements')}:</strong> {p.achievements}</p>}
                              </div>
                            )}
                            <Link to="/donate" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-burgundy hover:text-navy">{t('supportMission')} <ArrowRight size={14} /></Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default Impact;
