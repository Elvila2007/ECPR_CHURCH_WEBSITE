import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Info, Phone, Mail, CheckCircle2, Download, Search, Smartphone, Landmark, CreditCard, Banknote, Sparkles } from 'lucide-react';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import usePageMeta from '../../hooks/usePageMeta';
import { formatDate } from '../../utils/format';
import { PAGE_IMAGES } from '../../utils/images';

const METHODS = [
  { id: 'mtn-momo', icon: Smartphone },
  { id: 'airtel-money', icon: Smartphone },
  { id: 'bank-transfer', icon: Landmark },
  { id: 'card', icon: CreditCard },
  { id: 'cash', icon: Banknote },
];
const PRESETS = [1000, 5000, 10000, 25000, 50000, 100000];

const Donate = () => {
  const { t } = useLanguage();
  usePageMeta(t('donate'), 'Support ECPR ministry and development work through transparent giving.');
  const [summary, setSummary] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [lookupRef, setLookupRef] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [form, setForm] = useState({
    campaign: 'Church Ministry', amount: 10000, paymentMethod: 'mtn-momo',
    donorName: '', donorEmail: '', phoneNumber: '', donationType: 'one-time',
    frequency: 'monthly', isAnonymous: false, note: '',
  });

  useEffect(() => {
    Promise.all([
      api.get('/donations/summary/public'),
      api.get('/giving/campaigns/public').catch(() => ({ data: { items: [] } })),
      api.get('/settings').catch(() => ({ data: { item: null } })),
    ])
      .then(([s, c, st]) => {
        setSummary(s.data.items || []);
        setCampaigns(c.data.items || []);
        setSettings(st.data.item || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const submit = async (e) => {
    e.preventDefault();
    if (!Number(form.amount) || Number(form.amount) <= 0) {
      toast.error(t('amountRwf'));
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/giving/initiate', { ...form, amount: Number(form.amount) });
      setResult(data);
      toast.success(t('thankYouGiving'));
    } catch (err) {
      toast.error(err?.response?.data?.message || t('Save failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const lookup = async (e) => {
    e.preventDefault();
    if (!lookupRef.trim()) return;
    try {
      const { data } = await api.get(`/giving/lookup/${encodeURIComponent(lookupRef.trim())}`);
      setLookupResult(data.item);
    } catch {
      setLookupResult(null);
      toast.error(t('referenceLookup'));
    }
  };

  const downloadReceipt = () => {
    if (!result?.item) return;
    const doc = new jsPDF();
    const item = result.item;
    doc.setFillColor(20, 33, 61);
    doc.rect(0, 0, 210, 42, 'F');
    doc.setTextColor(198, 161, 91);
    doc.setFontSize(20);
    doc.text('ECPR · Giving Intent Receipt', 16, 22);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text('Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL)', 16, 32);
    doc.setTextColor(37, 43, 54);
    doc.setFontSize(12);
    const rows = [
      ['Reference', item.reference],
      ['Date', formatDate(item.donationDate || new Date())],
      ['Donor', item.isAnonymous ? 'Anonymous' : (item.donorName || 'Not provided')],
      ['Campaign', item.campaign],
      ['Amount', `${Number(item.amount).toLocaleString()} ${item.currency || 'RWF'}`],
      ['Method', item.paymentMethod],
      ['Frequency', item.donationType === 'recurring' ? item.frequency : 'One-time'],
      ['Status', item.paymentStatus === 'received' ? t('verifiedByAdmin') : t('pendingConfirmation')],
    ];
    rows.forEach(([k, v], i) => {
      const y = 58 + i * 12;
      doc.setFont('helvetica', 'bold');
      doc.text(`${k}:`, 16, y);
      doc.setFont('helvetica', 'normal');
      doc.text(String(v || ''), 62, y);
    });
    doc.setDrawColor(198, 161, 91);
    doc.line(16, 162, 194, 162);
    doc.setFontSize(9);
    doc.text(result.instructions || '', 16, 172, { maxWidth: 178 });
    doc.save(`ECPR-Receipt-${item.reference}.pdf`);
  };

  const campaignNames = Array.from(new Set([
    ...campaigns.map((c) => c.name),
    ...summary.map((s) => s.campaign),
    'Church Ministry', 'School & Education Activities', 'Medical Activities', 'Social & Community Development',
  ]));
  return (
    <div>
      <Hero title={t('Support the Mission')} subtitle={t('Your generosity helps ECPR proclaim the Gospel and serve communities through development activities.')} size="small" image={PAGE_IMAGES.donate} />
      <section className="section-pad bg-white/60">
        <div className="container-page">
          <SectionTitle eyebrow={t('Give')} title={t('Donations & Support')} subtitle={t("Support ECPR's ministry and development work. Donation records are managed transparently by church administration.")} />

          {campaigns.length > 0 && (
            <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {campaigns.map((c) => {
                const raised = c.amountReceived || 0;
                const pct = c.goalAmount > 0 ? Math.min(100, Math.round((raised / c.goalAmount) * 100)) : 0;
                return (
                  <div key={c._id} className="card card-hover reveal p-5">
                    <p className="text-xs font-bold uppercase tracking-widest text-burgundy">{t('campaign')}</p>
                    <h3 className="mt-1 font-serif text-lg font-bold text-navy">{c.name}</h3>
                    <p className="mt-2 line-clamp-2 text-xs text-mutedtext">{c.description}</p>
                    <div className="mt-4 flex items-baseline justify-between text-sm">
                      <span className="font-bold text-navy">{raised.toLocaleString()} {t('RWF')}</span>
                      <span className="text-xs text-mutedtext">{c.goalAmount > 0 ? `${pct}% ${t('ofGoal')}` : ''}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-lightgrey">
                      <div className="progress-shimmer h-full rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                    </div>
                    {c.goalAmount > 0 && <p className="mt-1.5 text-[11px] text-mutedtext">{t('goal')}: {c.goalAmount.toLocaleString()} {t('RWF')}</p>}
                    <button onClick={() => { set('campaign', c.name); document.getElementById('giving-form')?.scrollIntoView({ behavior: 'smooth' }); }} className="mt-4 text-xs font-semibold text-burgundy hover:text-navy">{t('giveNow')} →</button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr]">
            <div id="giving-form" className="card p-6 md:p-8 bg-white/95">
              {result?.item ? (
                <div className="animate-fade-slide">
                  <div className="flex items-center gap-3 text-success">
                    <CheckCircle2 size={28} />
                    <h3 className="font-serif text-2xl font-bold text-navy">{t('thankYouGiving')}</h3>
                  </div>
                  <div className="mt-5 rounded-lg border border-gold/50 bg-ivory p-5">
                    <p className="text-xs font-bold uppercase tracking-widest text-burgundy">{t('givingReference')}</p>
                    <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-navy">{result.item.reference}</p>
                    <p className="mt-3 text-sm text-darktext">{result.item.amount.toLocaleString()} {result.item.currency} · {result.item.campaign}</p>
                    <p className="mt-1 text-xs text-mutedtext">{t('pendingConfirmation')}</p>
                  </div>
                  <div className="mt-5 rounded-lg border border-gray-200 p-4">
                    <p className="text-sm font-semibold text-navy">{t('givingInstructions')}</p>
                    <p className="mt-2 text-sm leading-relaxed text-mutedtext">{result.instructions}</p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button onClick={downloadReceipt} className="btn-primary"><Download size={16} /> {t('downloadReceipt')}</button>
                    <Link to="/portal" className="btn-outline">{t('trackGiving')}</Link>
                    <button onClick={() => setResult(null)} className="text-sm font-semibold text-burgundy hover:underline">{t('giving')} +</button>
                  </div>
                </div>
              ) : (
                <form onSubmit={submit}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-burgundy"><Heart size={22} /></div>
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-navy">{t('giveOnline')}</h3>
                      <p className="text-xs text-mutedtext">{t('giving')} · ECPR ASBL</p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="label">{t('campaign')} *</label>
                      <select value={form.campaign} onChange={(e) => set('campaign', e.target.value)} className="input" required>
                        {campaignNames.map((name) => <option key={name} value={name}>{name}</option>)}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label">{t('presetAmount')}</label>
                      <div className="flex flex-wrap gap-2">
                        {PRESETS.map((v) => (
                          <button type="button" key={v} onClick={() => set('amount', v)} className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${Number(form.amount) === v ? 'border-navy bg-navy text-white' : 'border-gray-300 bg-white text-navy hover:border-gold'}`}>{v.toLocaleString()}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="label">{t('amountRwf')} *</label>
                      <input type="number" min="100" value={form.amount} onChange={(e) => set('amount', e.target.value)} className="input" required />
                    </div>
                    <div>
                      <label className="label">{t('recurring')}</label>
                      <select value={form.donationType} onChange={(e) => set('donationType', e.target.value)} className="input">
                        <option value="one-time">{t('oneTime')}</option>
                        <option value="recurring">{t('recurring')}</option>
                      </select>
                    </div>
                    {form.donationType === 'recurring' && (
                      <div className="sm:col-span-2">
                        <label className="label">Frequency</label>
                        <select value={form.frequency} onChange={(e) => set('frequency', e.target.value)} className="input">
                          {['weekly', 'monthly', 'quarterly', 'yearly'].map((f) => <option key={f} value={f}>{t(f)}</option>)}
                        </select>
                      </div>
                    )}
                    <div className="sm:col-span-2">
                      <label className="label">{t('paymentMethod')} *</label>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {METHODS.map(({ id, icon: Icon }) => (
                          <button type="button" key={id} onClick={() => set('paymentMethod', id)} className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition ${form.paymentMethod === id ? 'border-gold bg-ivory text-navy ring-1 ring-gold' : 'border-gray-200 text-mutedtext hover:border-gold/60'}`}>
                            <Icon size={16} className={form.paymentMethod === id ? 'text-burgundy' : 'text-mutedtext'} /> {t(id)}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="label">{t('donorName')}</label>
                      <input value={form.donorName} onChange={(e) => set('donorName', e.target.value)} className="input" placeholder="Jean Uwimana" />
                    </div>
                    <div>
                      <label className="label">{t('donorEmail')}</label>
                      <input type="email" value={form.donorEmail} onChange={(e) => set('donorEmail', e.target.value)} className="input" placeholder="you@example.com" />
                    </div>
                    <div>
                      <label className="label">{t('phoneNumber')}</label>
                      <input value={form.phoneNumber} onChange={(e) => set('phoneNumber', e.target.value)} className="input" placeholder="+250788..." />
                    </div>
                    <div>
                      <label className="label">{t('note')}</label>
                      <input value={form.note} onChange={(e) => set('note', e.target.value)} className="input" placeholder="..." />
                    </div>
                    <label className="flex items-center gap-2 text-sm text-darktext sm:col-span-2">
                      <input type="checkbox" checked={form.isAnonymous} onChange={(e) => set('isAnonymous', e.target.checked)} className="h-4 w-4 accent-[#6D1F36]" /> {t('anonymous')}
                    </label>
                  </div>
                  <div className="mt-5 rounded-md border border-gold/40 bg-ivory p-3.5 flex gap-3">
                    <Info size={18} className="mt-0.5 flex-shrink-0 text-burgundy" />
                    <p className="text-xs leading-relaxed text-darktext">{t('secureGivingNote')}</p>
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full py-3">
                    <Sparkles size={16} /> {submitting ? t('Saving...') : t('submitGiving')}
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-6">
              <div className="card p-6 md:p-8 bg-white/95">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-burgundy"><Info size={22} /></div>
                  <h3 className="font-serif text-2xl font-bold text-navy">{t('How to Give')}</h3>
                </div>
                <p className="mt-4 text-mutedtext leading-relaxed">{t('To make a donation to ECPR, please contact the church administration for official giving instructions and confirmation. This ensures your support is received and recorded properly.')}</p>
                <p className="mt-4 text-sm text-mutedtext leading-relaxed">{t('givingNote')}</p>
                <div className="mt-6 space-y-3 text-sm text-mutedtext">
                  <p className="flex items-center gap-2"><Mail size={16} className="text-gold" /> {settings?.contactEmail || 'musabyi120@yahoo.fr'}</p>
                  <p className="flex items-center gap-2"><Phone size={16} className="text-gold" /> {(settings?.phoneNumbers || ['0788755683','0728755683']).join(' / ')}</p>
                </div>
              </div>

              <div className="card p-6 bg-white/95">
                <h3 className="font-serif text-xl font-bold text-navy">{t('referenceLookup')}</h3>
                <form onSubmit={lookup} className="mt-3 flex gap-2">
                  <input value={lookupRef} onChange={(e) => setLookupRef(e.target.value)} placeholder="ECPR-20261224-XXXXXX" className="input flex-1 text-sm" />
                  <button type="submit" className="btn-secondary px-4 text-sm"><Search size={16} /> {t('lookup')}</button>
                </form>
                {lookupResult && (
                  <div className="mt-4 rounded-lg border border-gold/40 bg-ivory p-4 text-sm">
                    <p className="font-semibold text-navy">{lookupResult.campaign} · {Number(lookupResult.amount).toLocaleString()} {lookupResult.currency}</p>
                    <p className="mt-1 text-xs text-mutedtext">{lookupResult.paymentStatus === 'received' ? t('verifiedByAdmin') : t('pendingConfirmation')} · {formatDate(lookupResult.donationDate)}</p>
                  </div>
                )}
              </div>

              <div className="card p-6 md:p-8 bg-white/95">
                <h3 className="font-serif text-2xl font-bold text-navy">{t('Campaign Support Summary')}</h3>
                <p className="mt-2 text-sm text-mutedtext">{t('Summary of received donations recorded by administrators (by campaign).')}</p>
                {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : summary.length === 0 ? (
                  <div className="mt-6 rounded-md bg-lightgrey p-6 text-center text-mutedtext">{t('No donation records have been published yet.')}</div>
                ) : (
                  <div className="mt-6 space-y-4">
                    {summary.map((c) => {
                      const goal = campaigns.find((x) => x.name === c.campaign)?.goalAmount || 0;
                      const pct = goal > 0 ? Math.min(100, Math.round((c.amountReceived / goal) * 100)) : 0;
                      return (
                        <div key={c.campaign} className="rounded-md border border-gray-200 p-4">
                          <div className="flex items-center justify-between gap-4">
                            <h4 className="font-semibold text-navy">{c.campaign}</h4>
                            <span className="text-sm font-bold text-burgundy">{Number(c.amountReceived).toLocaleString()} {t('RWF')}</span>
                          </div>
                          <p className="mt-1 text-xs text-mutedtext">{c.count} {t('recorded donation(s)')}{goal > 0 ? ` · ${pct}% ${t('ofGoal')}` : ''}</p>
                          {goal > 0 && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-lightgrey"><div className="progress-shimmer h-full" style={{ width: `${pct}%` }} /></div>}
                        </div>
                      );
                    })}
                  </div>
                )}
                <p className="mt-6 text-xs text-mutedtext">{t('Amounts shown reflect records marked as received by ECPR administration.')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Donate;
