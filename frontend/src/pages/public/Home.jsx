import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, HeartHandshake, Users, ArrowRight, MapPin, Clock, HandHeart, Church, Sparkles, Play, TrendingUp, Heart } from 'lucide-react';
import HeroSlider from '../../components/HeroSlider';
import SectionTitle from '../../components/SectionTitle';
import LoadingSpinner from '../../components/LoadingSpinner';
import NewsletterSubscribe from '../../components/NewsletterSubscribe';
import api from '../../services/api';
import { formatDate, truncate } from '../../utils/format';
import { PAGE_IMAGES } from '../../utils/images';
import { useLanguage } from '../../context/LanguageContext';
import usePageMeta from '../../hooks/usePageMeta';

const Home = () => {
  const [profile, setProfile] = useState(null);
  const [events, setEvents] = useState([]);
  const [news, setNews] = useState([]);
  const [ministries, setMinistries] = useState([]);
  const [partners, setPartners] = useState([]);
  const [slides, setSlides] = useState([]);
  const [sermons, setSermons] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();
  usePageMeta('', 'ECPR is a Pentecostal Christian Church and development-oriented organization serving communities in Rwanda through the Gospel and practical development.');

  useEffect(() => {
    const load = async () => {
      try {
        const [p, e, n, m, pa, sl, se] = await Promise.all([
          api.get('/profile'),
          api.get('/events?upcoming=true&limit=3'),
          api.get('/news?published=true&limit=3'),
          api.get('/ministries?status=published&limit=3'),
          api.get('/partners?active=true'),
          api.get('/slides?active=true').catch(() => ({ data: { items: [] } })),
          api.get('/sermons?published=true&limit=3').catch(() => ({ data: { items: [] } })),
        ]);
        setProfile(p.data.item);
        setEvents(e.data.items || []);
        setNews(n.data.items || []);
        setMinistries(m.data.items || []);
        setPartners(pa.data.items || []);
        setSlides(sl.data.items || []);
        setSermons(se.data.items || []);
      } catch {
        // keep page usable
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const objectives = profile?.objectives?.length ? profile.objectives : [
    'To proclaim the Gospel of Salvation according to the order given by Jesus Christ.',
    'To develop social activities, school activities and medical activities.'
  ];

  const fallbackSlide = {
    eyebrow: t('Eglise Chretienne de Pentecote au Rwanda'),
    title: t('servingCommunities'),
    subtitle: profile?.mission || t('To proclaim the Gospel and run activities of Development.'),
    image: PAGE_IMAGES.home,
    primaryLabel: t('learnAboutUs'), primaryTo: '/about',
    secondaryLabel: t('joinOurEvents'), secondaryTo: '/events',
  };

  return (
    <div>
      <HeroSlider slides={slides} fallback={fallbackSlide} />

      <section className="relative -mt-8 z-20">
        <div className="container-page">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: Church, title: t('Worship & Fellowship'), text: t('A Christ-centered Pentecostal community rooted in faith and prayer.') },
              { icon: HeartHandshake, title: t('Community Development'), text: t('Serving people through practical social and development initiatives.') },
              { icon: Sparkles, title: t('Hope for Rwanda'), text: t('Proclaiming the Gospel and transforming lives across communities.') },
            ].map((item) => (
              <div key={item.title} className="card card-hover p-5 bg-white/95 backdrop-blur">
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-ivory p-3 text-burgundy border border-gold/20"><item.icon size={22} /></div>
                  <div>
                    <h3 className="font-semibold text-navy">{item.title}</h3>
                    <p className="mt-1 text-sm text-mutedtext leading-relaxed">{item.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad surface-alt">
        <div className="container-page grid items-center gap-6 lg:grid-cols-2">
          <div className="card reveal bg-white p-6 md:p-7">
            <p className="text-sm font-bold uppercase tracking-widest text-burgundy">{t('welcomeTo')}</p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-navy">{profile?.organizationName || t('Eglise Chretienne de Pentecote au Rwanda')}</h2>
            <p className="mt-4 text-mutedtext leading-relaxed">{profile?.history ? truncate(t(profile.history), 320) : t('ECPR is a Pentecostal Christian Church and development-oriented organization serving communities in Rwanda through the proclamation of the Gospel and practical development activities.')}</p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-ivory p-4 border border-gray-200"><p className="text-2xl font-bold text-navy">ECPR</p><p className="text-xs text-mutedtext mt-1">{t('Faith & Service')}</p></div>
              <div className="rounded-lg bg-ivory p-4 border border-gray-200"><p className="text-2xl font-bold text-navy">{t('Rwanda')}</p><p className="text-xs text-mutedtext mt-1">{t('Serving Communities')}</p></div>
            </div>
          </div>
          <div className="reveal">
            <SectionTitle eyebrow={t('welcomeTo')} title={t('Faith, Hope, and Community')} subtitle={t('A Pentecostal Christian Church committed to the Gospel and holistic community development in Rwanda.')} align="left" />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="card card-hover p-5">
                <h3 className="font-semibold text-navy">{t('ourVision')}</h3>
                <p className="mt-2 text-sm text-mutedtext">{t(profile?.vision) || t('Mark 16:15 - "Go into all the World and preach the good news to all creation."')}</p>
              </div>
              <div className="card card-hover p-5">
                <h3 className="font-semibold text-navy">{t('ourMission')}</h3>
                <p className="mt-2 text-sm text-mutedtext">{t(profile?.mission) || t('To proclaim the Gospel and run activities of Development.')}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/about" className="btn-secondary">{t('readMore')} <ArrowRight size={16} /></Link>
              <Link to="/impact" className="btn-outline">{t('exploreImpact')}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page">
          <SectionTitle eyebrow={t('whatWeDo')} title={t('ourObjectives')} subtitle={t("Guided by Christ's commission, we serve through evangelism and community development.")} />
          <div className="grid gap-6 md:grid-cols-2">
            {objectives.map((obj, i) => (
              <div key={i} className="card card-hover reveal flex gap-4 p-6 border-l-4 border-l-gold">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-ivory text-burgundy border border-gold/20">
                  {i === 0 ? <BookOpen size={22} /> : <HeartHandshake size={22} />}
                </div>
                <div>
                  <h3 className="font-semibold text-navy">{t('Objective')} {i + 1}</h3>
                  <p className="mt-2 text-mutedtext leading-relaxed">{t(obj)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {!loading && sermons.length > 0 && (
        <section className="section-pad surface-alt">
          <div className="container-page">
            <div className="mb-5 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <SectionTitle eyebrow={t('latestSermon')} title={t('sermons')} subtitle={t('listenNow')} align="left" />
              <Link to="/sermons" className="btn-outline">{t('allSermons')}</Link>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {sermons.map((s) => (
                <div key={s._id} className="card card-hover reveal overflow-hidden group">
                  <div className="relative h-44 overflow-hidden bg-navy">
                    {s.thumbnail ? <img src={s.thumbnail} alt={s.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="h-full w-full bg-gradient-to-br from-navy to-burgundy" />}
                    <div className="absolute inset-0 bg-navy/30" />
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-navy"><Play size={12} /> {s.duration || s.mediaType}</span>
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-widest text-burgundy">{s.series || s.scripture || t('sermons')}</p>
                    <h3 className="mt-1 font-serif text-lg font-bold text-navy">{s.title}</h3>
                    <p className="mt-1 text-xs text-mutedtext">{s.speaker}{s.scripture ? ` · ${s.scripture}` : ''}</p>
                    <Link to={`/sermons?id=${s._id}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-burgundy hover:text-navy">{t('listenNow')} <ArrowRight size={14} /></Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section-pad surface-alt">
        <div className="container-page">
          <div className="mb-5 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <SectionTitle eyebrow={t('ministries')} title={t('ourMinistries')} subtitle={t('Discover the ministries through which we worship, grow, and serve.')} align="left" />
            <Link to="/ministries" className="btn-outline">{t('viewAll')}</Link>
          </div>
          {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : (
            <div className="grid gap-6 md:grid-cols-3">
              {ministries.length === 0 ? <p className="text-mutedtext">{t('Ministry information will be available soon.')}</p> : ministries.map((m) => (
                <div key={m._id} className="card card-hover reveal overflow-hidden group">
                  {m.image ? <img src={m.image} alt={m.name} className="h-52 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" /> : <div className="h-52 w-full bg-gradient-to-br from-ivory to-[#efe7d8] border-b border-gray-200 flex items-center justify-center text-navy"><HandHeart size={40} /></div>}
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-widest text-burgundy/80">{t('Ministry')}</p>
                    <h3 className="mt-1 font-serif text-xl font-bold text-navy">{m.name}</h3>
                    <p className="mt-2 text-sm text-mutedtext leading-relaxed">{truncate(m.description, 120)}</p>
                    <Link to="/ministries" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-burgundy hover:text-navy">{t('readMore')} <ArrowRight size={14} /></Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page grid gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-8 flex items-end justify-between gap-4">
              <SectionTitle eyebrow={t('upcomingEvents')} title={t('joinOurEvents')} align="left" />
              <Link to="/events" className="text-sm font-semibold text-burgundy hover:text-navy">{t('viewAll')}</Link>
            </div>
            <div className="space-y-4">
              {events.length === 0 ? <div className="card p-6 text-mutedtext">{t('No upcoming events at the moment.')}</div> : events.map((ev) => (
                <Link key={ev._id} to={`/events/${ev._id}`} className="card card-hover flex gap-4 p-4">
                  <div className="flex h-16 w-16 flex-shrink-0 flex-col items-center justify-center rounded-lg bg-navy text-white shadow-sm">
                    <span className="text-[11px] uppercase tracking-wide">{new Date(ev.eventDate).toLocaleString('en-US', { month: 'short' })}</span>
                    <span className="text-xl font-bold text-gold">{new Date(ev.eventDate).getDate()}</span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-navy">{ev.title}</h3>
                    <p className="mt-1 flex items-center gap-2 text-xs text-mutedtext"><MapPin size={13} className="text-burgundy" /> {ev.location || t('Location to be announced')}</p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-mutedtext"><Clock size={13} className="text-burgundy" /> {formatDate(ev.eventDate)}{ev.startTime ? ` · ${ev.startTime}` : ''}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-8 flex items-end justify-between gap-4">
              <SectionTitle eyebrow={t('latestNews')} title={t('newsAnnouncements')} align="left" />
              <Link to="/news" className="text-sm font-semibold text-burgundy hover:text-navy">{t('viewAll')}</Link>
            </div>
            <div className="space-y-4">
              {news.length === 0 ? <div className="card p-6 text-mutedtext">{t('No news published yet.')}</div> : news.map((n) => (
                <Link key={n._id} to={`/news/${n.slug || n._id}`} className="card card-hover flex gap-4 overflow-hidden p-3">
                  {n.featuredImage ? <img src={n.featuredImage} alt={n.title} className="h-24 w-28 flex-shrink-0 rounded-md object-cover" /> : <div className="h-24 w-28 flex-shrink-0 rounded-md bg-ivory border border-gray-200 flex items-center justify-center text-burgundy"><BookOpen size={24} /></div>}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-burgundy">{n.category || t('News')}</p>
                    <h3 className="mt-1 font-semibold text-navy leading-snug">{truncate(n.title, 70)}</h3>
                    <p className="mt-1 text-xs text-mutedtext">{formatDate(n.publishedAt || n.createdAt)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad surface-alt">
        <div className="container-page">
          <SectionTitle eyebrow={t('ourPartners')} title={t('partnersTitle')} subtitle={t('We appreciate our partners who support the mission and development work of ECPR.')} />
          <div className="flex flex-wrap items-center justify-center gap-6">
            {(partners.length ? partners : [{ name: 'Salt and Light International', _id: 'p1' }, { name: 'FHPO', _id: 'p2' }]).map((p) => (
              <div key={p._id} className="card card-hover flex min-w-[240px] items-center gap-4 px-8 py-6 bg-white/90">
                {p.logo ? <img src={p.logo} alt={p.name} className="h-14 w-14 rounded object-contain" /> : <div className="flex h-14 w-14 items-center justify-center rounded-full bg-navy text-gold"><Users size={24} /></div>}
                <div>
                  <h3 className="font-semibold text-navy">{p.name === 'Salt and Light International' ? t('Salt and Light International') : p.name}</h3>
                  <p className="text-sm text-mutedtext">{t('Partner')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <NewsletterSubscribe />

        <section className="relative overflow-hidden bg-navy py-10 text-white">
        <div className="absolute inset-0 opacity-20" style={{backgroundImage:'radial-gradient(circle at 20% 20%, #C6A15B 0, transparent 35%), radial-gradient(circle at 80% 30%, #ffffff 0, transparent 25%)'}} />
        <div className="container-page relative text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-gold">{t('getInvolved')}</p>
          <h2 className="mt-3 font-serif text-3xl font-bold md:text-4xl">{t("Be Part of God's Work in Rwanda")}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-gray-200">{t('Join us in worship, serve through our ministries, support development projects, or send a prayer request. We welcome you.')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/contact" className="btn-primary">{t('contactUs')}</Link>
            <Link to="/prayer-request" className="btn-outline border-white text-white hover:bg-white hover:text-navy">{t('prayerRequest')}</Link>
            <Link to="/donate" className="btn-outline border-gold text-gold hover:bg-gold hover:text-navy"><Heart size={16} /> {t('supportMission')}</Link>
            <Link to="/portal" className="btn-outline border-white/50 text-white hover:bg-white hover:text-navy"><TrendingUp size={16} /> {t('myEcpr')}</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
