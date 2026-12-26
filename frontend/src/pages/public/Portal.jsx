import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ShieldCheck, LogOut, Heart, CalendarDays, Sparkles, CheckCircle2, Clock, Newspaper } from 'lucide-react';
import toast from 'react-hot-toast';
import Hero from '../../components/Hero';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { formatDate } from '../../utils/format';
import { useLanguage } from '../../context/LanguageContext';
import usePageMeta from '../../hooks/usePageMeta';

const TOKEN_KEY = 'ecpr_portal_token';
const EMAIL_KEY = 'ecpr_portal_email';

const Portal = () => {
  const { t } = useLanguage();
  usePageMeta(t('portalTitle'), 'Private access to your ECPR giving, prayer requests, and event registrations.');
  const [email, setEmail] = useState(localStorage.getItem(EMAIL_KEY) || '');
  const [code, setCode] = useState('');
  const [step, setStep] = useState(localStorage.getItem(TOKEN_KEY) ? 'summary' : 'email');
  const [demoCode, setDemoCode] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadSummary = async (token) => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/portal/summary', { headers: { Authorization: `Bearer ${token}` } });
      setData(res.items);
      setStep('summary');
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setStep('email');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) loadSummary(token);
  }, []);

  const requestCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: res } = await api.post('/portal/request-code', { email });
      toast.success(res.emailSent ? t('codeSent') : t('demoCodeNotice'));
      setDemoCode(res.demoCode || '');
      setStep('code');
    } catch (err) {
      toast.error(err?.response?.data?.message || t('invalidCode'));
    } finally {
      setLoading(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: res } = await api.post('/portal/verify-code', { email, code });
      localStorage.setItem(TOKEN_KEY, res.token);
      localStorage.setItem(EMAIL_KEY, email);
      setDemoCode('');
      await loadSummary(res.token);
    } catch (err) {
      toast.error(err?.response?.data?.message || t('invalidCode'));
    } finally {
      setLoading(false);
    }
  };

  const signOut = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
    setData(null);
    setCode('');
    setStep('email');
  };

  return (
    <div>
      <Hero title={t('portalTitle')} subtitle={t('portalSubtitle')} size="small" />
      <section className="section-pad bg-white/60">
        <div className="container-page max-w-4xl">
          {step === 'email' && (
            <div className="card mx-auto max-w-lg p-8">
              <div className="flex items-center gap-3 text-burgundy"><ShieldCheck size={24} /><h2 className="font-serif text-2xl font-bold text-navy">{t('portalTitle')}</h2></div>
              <p className="mt-3 text-sm text-mutedtext">{t('portalSubtitle')}</p>
              <form onSubmit={requestCode} className="mt-6 space-y-4">
                <div>
                  <label className="label">{t('enterEmail')}</label>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="you@example.com" />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full"><Mail size={16} /> {loading ? t('Loading...') : t('sendCode')}</button>
              </form>
              <p className="mt-4 text-xs text-mutedtext">We never share your email or personal records with third parties.</p>
            </div>
          )}

          {step === 'code' && (
            <div className="card mx-auto max-w-lg p-8">
              <h2 className="font-serif text-2xl font-bold text-navy">{t('verificationCode')}</h2>
              <p className="mt-2 text-sm text-mutedtext">{email}</p>
              {demoCode && <p className="mt-3 rounded-md border border-gold/40 bg-ivory p-3 text-sm text-navy">{t('demoCodeNotice')} <strong className="font-mono text-lg tracking-widest text-burgundy">{demoCode}</strong></p>}
              <form onSubmit={verify} className="mt-5 space-y-4">
                <div>
                  <label className="label">{t('verificationCode')}</label>
                  <input required inputMode="numeric" maxLength="6" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} className="input text-center font-mono text-2xl tracking-[0.5em]" placeholder="000000" />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? t('Loading...') : t('verify')}</button>
                <button type="button" onClick={() => setStep('email')} className="w-full text-sm font-semibold text-burgundy hover:underline">{t('Cancel')}</button>
              </form>
            </div>
          )}

          {step === 'summary' && (loading ? <div className="flex justify-center py-12"><LoadingSpinner /></div> : (
            <div>
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-widest text-burgundy">{t('myEcpr')}</p>
                  <h2 className="mt-1 font-serif text-3xl font-bold text-navy">{email}</h2>
                </div>
                <button onClick={signOut} className="btn-outline text-sm"><LogOut size={16} /> {t('signOut')}</button>
              </div>

              {!data || (!data.donations?.length && !data.prayers?.length && !data.rsvps?.length) ? (
                <div className="card p-10 text-center text-mutedtext">{t('noRecords')}</div>
              ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="card p-6">
                    <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-navy"><Heart size={18} className="text-burgundy" /> {t('myDonations')}</h3>
                    <div className="mt-4 space-y-3">
                      {data.donations?.length ? data.donations.map((d) => (
                        <div key={d._id} className="rounded-lg border border-gray-200 p-3 text-sm">
                          <div className="flex justify-between gap-2"><span className="font-semibold text-navy">{d.campaign}</span><span className="font-bold text-burgundy">{Number(d.amount).toLocaleString()} {d.currency}</span></div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-mutedtext">
                            <span className="font-mono">{d.reference}</span> · {formatDate(d.donationDate)} ·
                            {d.paymentStatus === 'received' ? <span className="inline-flex items-center gap-1 font-semibold text-success"><CheckCircle2 size={12} /> {t('verifiedByAdmin')}</span> : <span className="inline-flex items-center gap-1 text-gold"><Clock size={12} /> {t('pendingConfirmation')}</span>}
                          </div>
                        </div>
                      )) : <p className="text-sm text-mutedtext">{t('noRecords')}</p>}
                    </div>
                  </div>

                  <div className="card p-6">
                    <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-navy"><CalendarDays size={18} className="text-burgundy" /> {t('myEvents')}</h3>
                    <div className="mt-4 space-y-3">
                      {data.rsvps?.length ? data.rsvps.map((r) => (
                        <div key={r._id} className="rounded-lg border border-gray-200 p-3 text-sm">
                          <p className="font-semibold text-navy">{r.eventId?.title || t('events')}</p>
                          <p className="mt-1 text-xs text-mutedtext">{formatDate(r.eventId?.eventDate)} · {r.guests} × {t('guests')} · {r.eventId?.location || 'ECPR'}</p>
                        </div>
                      )) : <p className="text-sm text-mutedtext">{t('noRecords')}</p>}
                    </div>
                  </div>

                  <div className="card p-6">
                    <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-navy"><Sparkles size={18} className="text-burgundy" /> {t('myPrayerRequests')}</h3>
                    <div className="mt-4 space-y-3">
                      {data.prayers?.length ? data.prayers.map((p) => (
                        <div key={p._id} className="rounded-lg border border-gray-200 p-3 text-sm">
                          <p className="line-clamp-2 text-darktext">{p.request}</p>
                          <p className="mt-1 text-xs text-mutedtext">{formatDate(p.createdAt)} · {p.status}</p>
                        </div>
                      )) : <p className="text-sm text-mutedtext">{t('noRecords')}</p>}
                    </div>
                  </div>

                  <div className="card p-6">
                    <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-navy"><Newspaper size={18} className="text-burgundy" /> {t('newsletterStatus')}</h3>
                    <p className="mt-4 text-sm text-mutedtext">{data.subscribed ? t('subscribed') : t('notSubscribed')}</p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link to="/events" className="btn-outline text-sm">{t('events')}</Link>
                      <Link to="/donate" className="btn-primary text-sm">{t('giveNow')}</Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Portal;
