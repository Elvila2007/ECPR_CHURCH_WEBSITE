import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Clock, CalendarDays, ArrowLeft, CalendarPlus, Radio, CheckCircle2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/LoadingSpinner';
import ScrollProgressBar from '../../components/ScrollProgressBar';
import ShareButtons from '../../components/ShareButtons';
import Countdown from '../../components/Countdown';
import api from '../../services/api';
import { formatDate } from '../../utils/format';
import { downloadIcs, googleCalendarUrl } from '../../utils/calendar';
import { useLanguage } from '../../context/LanguageContext';
import usePageMeta from '../../hooks/usePageMeta';

const EventDetails = () => {
  const { t } = useLanguage();
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [rsvp, setRsvp] = useState({ fullName: '', email: '', phone: '', guests: 1, note: '' });
  usePageMeta(event?.title || t('Event Details'), event?.description?.slice(0, 160));

  useEffect(() => {
    api.get(`/events/${id}`).then((r) => setEvent(r.data.item)).catch(() => setError(t('Event not found'))).finally(() => setLoading(false));
  }, [id, t]);

  const submitRsvp = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/rsvps/${id}`, rsvp);
      setRegistered(true);
      toast.success(t('registered'));
    } catch (err) {
      toast.error(err?.response?.data?.message || t('Save failed'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;
  if (error || !event) return <div className="container-page py-20 text-center"><p className="text-danger">{error || t('Event not found')}</p><Link to="/events" className="btn-secondary mt-4">{t('Back to Events')}</Link></div>;

  const videoUrl = event.livestreamUrl || '';
  const embedUrl = videoUrl.includes('youtube.com/watch?v=')
    ? `https://www.youtube.com/embed/${videoUrl.split('v=')[1].split('&')[0]}`
    : videoUrl.includes('youtu.be/') ? `https://www.youtube.com/embed/${videoUrl.split('youtu.be/')[1].split('?')[0]}` : '';

  return (
    <div>
      <ScrollProgressBar />
      <section className="relative overflow-hidden bg-navy py-16 text-white">
        <div className="absolute inset-0 opacity-20" style={{backgroundImage:'radial-gradient(circle at 80% 20%, #C6A15B 0, transparent 35%)'}} />
        <div className="container-page relative">
          <Link to="/events" className="inline-flex items-center gap-2 text-sm text-gold hover:underline"><ArrowLeft size={16} /> {t('Back to Events')}</Link>
          <p className="mt-4 text-sm font-bold uppercase tracking-widest text-gold">{event.category ? t(event.category) : t('Event')}</p>
          <h1 className="mt-2 font-serif text-4xl font-bold">{event.title}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <Countdown target={event.eventDate} label={t('nextService')} />
            <ShareButtons title={event.title} />
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {embedUrl && (
              <div className="mb-6 overflow-hidden rounded-xl border border-gold/40 bg-navy shadow-soft">
                <div className="flex items-center gap-2 bg-navy px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-gold"><Radio size={15} /> {t('livestream')}</div>
                <iframe src={embedUrl} title={t('watchLive')} className="aspect-video w-full" allow="autoplay; encrypted-media" allowFullScreen />
              </div>
            )}
            {event.image && <img src={event.image} alt={event.title} className="mb-6 w-full rounded-lg object-cover shadow-soft max-h-[420px]" />}
            <div className="prose max-w-none text-mutedtext leading-relaxed whitespace-pre-line">{event.description || t('More details will be shared soon.')}</div>
            {event.registrationDetails && (
              <div className="mt-8 rounded-lg border border-gold/30 bg-ivory p-5">
                <p className="font-semibold text-navy">{t('Registration Details')}</p>
                <p className="mt-2 whitespace-pre-line text-sm text-mutedtext">{event.registrationDetails}</p>
              </div>
            )}
            <div className="mt-8">
              <ShareButtons title={event.title} />
            </div>
          </div>

          <aside className="space-y-5">
            <div className="card h-fit p-6">
              <h3 className="font-semibold text-navy">{t('Event Details')}</h3>
              <div className="mt-4 space-y-4 text-sm">
                <div className="flex gap-3"><CalendarDays className="mt-0.5 text-burgundy" size={18} /><div><p className="font-medium text-navy">{t('Date')}</p><p className="text-mutedtext">{formatDate(event.eventDate)}{event.endDate ? ` - ${formatDate(event.endDate)}` : ''}</p></div></div>
                <div className="flex gap-3"><Clock className="mt-0.5 text-burgundy" size={18} /><div><p className="font-medium text-navy">{t('Time')}</p><p className="text-mutedtext">{event.startTime || t('To be announced')}{event.endTime ? ` - ${event.endTime}` : ''}</p></div></div>
                <div className="flex gap-3"><MapPin className="mt-0.5 text-burgundy" size={18} /><div><p className="font-medium text-navy">{t('Location')}</p><p className="text-mutedtext">{event.location || t('To be announced')}</p></div></div>
              </div>
              <div className="mt-6 border-t pt-5">
                <p className="mb-2 text-xs font-bold uppercase tracking-widest text-burgundy">{t('addToCalendar')}</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => downloadIcs(event)} className="btn-outline px-3 py-2 text-xs"><CalendarPlus size={14} /> {t('downloadIcs')}</button>
                  <a href={googleCalendarUrl(event)} target="_blank" rel="noreferrer" className="btn-outline px-3 py-2 text-xs"><CalendarDays size={14} /> {t('googleCalendar')}</a>
                </div>
              </div>
            </div>

            <div className="card border-t-4 border-t-gold p-6">
              <div className="flex items-center gap-2 text-burgundy"><Users size={18} /><h3 className="font-serif text-xl font-bold text-navy">{t('rsvpTitle')}</h3></div>
              <p className="mt-2 text-sm text-mutedtext">{t('rsvpSubtitle')}</p>
              {registered ? (
                <div className="mt-5 rounded-lg border border-success/30 bg-success/10 p-4 text-sm text-success">
                  <p className="flex items-center gap-2 font-semibold"><CheckCircle2 size={18} /> {t('registered')}</p>
                  <Link to="/portal" className="mt-2 inline-block font-semibold text-navy underline">{t('myEcpr')}</Link>
                </div>
              ) : event.registrationOpen === false ? (
                <p className="mt-4 text-sm text-mutedtext">{t('No upcoming events at the moment.')}</p>
              ) : (
                <form onSubmit={submitRsvp} className="mt-5 space-y-3">
                  <div>
                    <label className="label">{t('Full Name *')}</label>
                    <input required value={rsvp.fullName} onChange={(e) => setRsvp({ ...rsvp, fullName: e.target.value })} className="input" />
                  </div>
                  <div>
                    <label className="label">{t('Email *')}</label>
                    <input required type="email" value={rsvp.email} onChange={(e) => setRsvp({ ...rsvp, email: e.target.value })} className="input" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label">{t('Phone')}</label>
                      <input value={rsvp.phone} onChange={(e) => setRsvp({ ...rsvp, phone: e.target.value })} className="input" placeholder="+250788..." />
                    </div>
                    <div>
                      <label className="label">{t('guests')}</label>
                      <input type="number" min="1" max="20" value={rsvp.guests} onChange={(e) => setRsvp({ ...rsvp, guests: e.target.value })} className="input" />
                    </div>
                  </div>
                  <div>
                    <label className="label">{t('note')}</label>
                    <input value={rsvp.note} onChange={(e) => setRsvp({ ...rsvp, note: e.target.value })} className="input" />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary w-full">{submitting ? t('Saving...') : t('register')}</button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default EventDetails;
