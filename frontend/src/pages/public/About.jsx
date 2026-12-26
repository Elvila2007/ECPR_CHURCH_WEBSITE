import { useEffect, useState } from 'react';
import Hero from '../../components/Hero';
import SectionTitle from '../../components/SectionTitle';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../services/api';
import { PAGE_IMAGES } from '../../utils/images';
import { useLanguage } from '../../context/LanguageContext';

const About = () => {
  const { t } = useLanguage();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/profile').then(r => setProfile(r.data.item)).catch(() => {}).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;
  const p = profile || {};
  const objectives = p.objectives?.length ? p.objectives : [
    t('To proclaim the Gospel of Salvation according to the order given by Jesus Christ.'),
    t('To develop social activities, school activities and medical activities.')
  ];

  return (
    <div>
      <Hero title={t('About ECPR')} subtitle={t('Learn about our identity, vision, mission, and commitment to the Gospel and community development.')} image={PAGE_IMAGES.about} size="small" />

      <section className="section-pad bg-white/60">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow={t('Who We Are')} title={t('Organization Profile')} align="left" />
            <p className="text-mutedtext leading-relaxed">{p.organizationName || t('Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL)')} ({p.englishName || t('Pentecostal Christian Church in Rwanda')}) {t('is a Pentecostal Christian Church and development-oriented organization in Rwanda.')}</p>
            <p className="mt-4 text-mutedtext leading-relaxed">{p.history ? t(p.history) : t('Historical background information will be updated by the church administration.')}</p>
            <div className="mt-6 card p-5">
              <h3 className="font-semibold text-navy">{t('Geographic Scope')}</h3>
              <p className="mt-2 text-mutedtext">{p.geographicScope || t('Rwanda')}</p>
            </div>
          </div>
          <div className="card bg-ivory p-8 flex flex-col justify-center">
            <p className="text-sm font-bold uppercase tracking-widest text-burgundy">{t('Our Identity')}</p>
            <h3 className="mt-3 font-serif text-2xl font-bold text-navy">{t('A Church with a Mission')}</h3>
            <p className="mt-4 text-mutedtext leading-relaxed">{t('ECPR serves people through worship, teaching, and practical development activities that bring hope and transformation to communities.')}</p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-md bg-white p-4 border border-gray-200">
                <p className="text-2xl font-bold text-navy">2002</p>
                <p className="text-xs text-mutedtext mt-1">{t('Ministerial recognition')}</p>
              </div>
              <div className="rounded-md bg-white p-4 border border-gray-200">
                <p className="text-2xl font-bold text-navy">{t('Rwanda')}</p>
                <p className="text-xs text-mutedtext mt-1">{t('Geographic scope')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad surface-alt">
        <div className="container-page grid gap-8 md:grid-cols-2">
          <div className="card card-hover p-8 bg-white/95">
            <p className="text-sm font-bold uppercase tracking-widest text-burgundy">{t('Our Vision')}</p>
            <h3 className="mt-2 font-serif text-2xl font-bold text-navy">{t('Vision')}</h3>
            <p className="mt-4 text-mutedtext leading-relaxed">{t(p.vision) || t('Mark 16:15 - "Go into all the World and preach the good news to all creation."')}</p>
          </div>
          <div className="card card-hover p-8 bg-white/95">
            <p className="text-sm font-bold uppercase tracking-widest text-burgundy">{t('Our Mission')}</p>
            <h3 className="mt-2 font-serif text-2xl font-bold text-navy">{t('Mission')}</h3>
            <p className="mt-4 text-mutedtext leading-relaxed">{t(p.mission) || t('To proclaim the Gospel and run activities of Development.')}</p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white/60">
        <div className="container-page">
          <SectionTitle eyebrow={t('Our Purpose')} title={t('Objectives')} />
          <div className="grid gap-6 md:grid-cols-2">
            {objectives.map((obj, i) => (
              <div key={i} className="card card-hover border-l-4 border-l-gold p-6">
                <div className="text-sm font-bold text-gold">0{i + 1}</div>
                <p className="mt-2 text-darktext">{obj}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad surface-alt">
        <div className="container-page">
          <SectionTitle eyebrow={t('Legal Information')} title={t('Registration & Compliance')} align="left" />
          <div className="card p-6 md:p-8 bg-white/95">
            <ul className="space-y-3 text-mutedtext">
              {(p.registrationDetails || "Ministerial Order No 036/17 of 16 October 2002. Official Gazette 46th Year No 20bis of 15 October 2007. Certificate of Compliance dated 15/04/2012. Certificate of Compliance No 223/RGB/2020.").split('.').map((s, i) => s.trim() ? (
                <li key={i} className="flex gap-3"><span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-burgundy" /><span>{s.trim()}.</span></li>
              ) : null)}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white/60">
        <div className="container-page">
          <SectionTitle eyebrow={t('Who We Serve')} title={t('Target Audience')} />
          <div className="flex flex-wrap justify-center gap-3">
            {(p.targetAudience?.length ? p.targetAudience : [t('Church members'), t('Church leaders'), t('Pastors and administrators'), t('Visitors and Christians'), t('Development beneficiaries'), t('Potential partners and supporters')]).map((item, i) => (
              <span key={i} className="rounded-full border border-navy/20 bg-ivory px-5 py-2 text-sm font-medium text-navy">{item}</span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
