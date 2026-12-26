import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Mail, Phone, MapPin, Facebook, Youtube, Instagram, Globe, MessageCircle } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import NewsletterSubscribe from './NewsletterSubscribe';

const logoSrc = '/logo/ecpr-logo.png';

const Footer = () => {
  const [settings, setSettings] = useState(null);
  const [profile, setProfile] = useState(null);
  const { t } = useLanguage();
  useEffect(() => {
    api.get('/settings').then(r => setSettings(r.data.item)).catch(() => {});
    api.get('/profile').then(r => setProfile(r.data.item)).catch(() => {});
  }, []);
  const phones = settings?.phoneNumbers?.length ? settings.phoneNumbers : (profile?.phoneNumbers?.length ? profile.phoneNumbers : ['0788755683', '0728755683']);
  const email = settings?.contactEmail || profile?.email || 'musabyi120@yahoo.fr';
  const social = settings?.socialLinks || {};
  const logo = settings?.logo || logoSrc;
  return (
    <footer className="bg-navy text-gray-200">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold bg-white overflow-hidden">
              <img src={logo} alt={t('ECPR Logo')} className="h-full w-full object-cover" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-white">ECPR</h3>
              <p className="text-xs text-gray-300">{t('churchName')}</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-gray-300">
            {profile?.mission || t('To proclaim the Gospel and run activities of Development.')}
          </p>
          <NewsletterSubscribe variant="footer" />
          <div className="mt-5 flex gap-3">
            {social.facebook && <a href={social.facebook} target="_blank" rel="noreferrer" className="rounded bg-white/10 p-2 hover:bg-gold hover:text-navy" aria-label="Facebook"><Facebook size={18} /></a>}
            {social.youtube && <a href={social.youtube} target="_blank" rel="noreferrer" className="rounded bg-white/10 p-2 hover:bg-gold hover:text-navy" aria-label="YouTube"><Youtube size={18} /></a>}
            {social.instagram && <a href={social.instagram} target="_blank" rel="noreferrer" className="rounded bg-white/10 p-2 hover:bg-gold hover:text-navy" aria-label="Instagram"><Instagram size={18} /></a>}
            {social.x && <a href={social.x} target="_blank" rel="noreferrer" className="rounded bg-white/10 p-2 hover:bg-gold hover:text-navy" aria-label="X"><Globe size={18} /></a>}
            <a href={`https://wa.me/${(settings?.whatsappNumber || '250788755683').replace(/[^\d]/g, '')}`} target="_blank" rel="noreferrer" className="rounded bg-[#25D366] p-2 text-white hover:opacity-85" aria-label="WhatsApp"><MessageCircle size={18} /></a>
          </div>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-white">{t('quickLinks')}</h4>
          <div className="mt-3 h-0.5 w-10 bg-gold" />
          <ul className="mt-4 space-y-2 text-sm">
            {[[t('about'),'/about'],[t('beliefs'),'/doctrine'],[t('ministries'),'/ministries'],[t('projects'),'/projects'],[t('events'),'/events'],[t('news'),'/news']].map(([label,to]) => (
              <li key={to}><Link to={to} className="hover:text-gold">{label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-white">{t('getInvolved')}</h4>
          <div className="mt-3 h-0.5 w-10 bg-gold" />
          <ul className="mt-4 space-y-2 text-sm">
            {[[t('prayerRequest'),'/prayer-request'],[t('donate'),'/donate'],[t('sermons'),'/sermons'],[t('impact'),'/impact'],[t('myEcpr'),'/portal'],[t('gallery'),'/gallery'],[t('partnersTitle'),'/partners'],[t('contactUs'),'/contact']].map(([label,to]) => (
              <li key={to}><Link to={to} className="hover:text-gold">{label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-white">{t('contactInfo')}</h4>
          <div className="mt-3 h-0.5 w-10 bg-gold" />
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3"><MapPin size={18} className="mt-0.5 flex-shrink-0 text-gold" /><span>{t('Rwanda')}</span></li>
            <li className="flex gap-3"><Mail size={18} className="mt-0.5 flex-shrink-0 text-gold" /><a href={`mailto:${email}`} className="hover:text-gold">{email}</a></li>
            <li className="flex gap-3"><Phone size={18} className="mt-0.5 flex-shrink-0 text-gold" /><span>{phones.join(' / ')}</span></li>
          </ul>
          <p className="mt-4 text-xs text-gray-400">{t('Website:')} {profile?.website || 'www.pccr.e-monsite.com'}</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-sm text-gray-300 md:flex-row">
          <p>&copy; {new Date().getFullYear()} {settings?.footerText || t('Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL). All rights reserved.')}</p>
          <p className="text-gray-400">{t('Built for ECPR Ministry & Development')}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
