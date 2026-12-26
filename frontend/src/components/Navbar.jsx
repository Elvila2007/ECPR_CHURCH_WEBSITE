import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const logoSrc = '/logo/ecpr-logo.png';

const menus = [
  {
    label: 'About',
    children: [
      { label: 'About Us', to: '/about' },
      { label: 'Beliefs', to: '/doctrine' },
      { label: 'Leadership', to: '/leadership' },
    ],
  },
  {
    label: 'Ministries',
    children: [
      { label: 'Ministries', to: '/ministries' },
      { label: 'Projects', to: '/projects' },
      { label: 'Impact', to: '/impact' },
    ],
  },
  { label: 'Sermons', to: '/sermons' },
  {
    label: 'Events & News',
    children: [
      { label: 'Events', to: '/events' },
      { label: 'News', to: '/news' },
    ],
  },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(null);
  const [settings, setSettings] = useState(null);
  const { t } = useLanguage();

  useEffect(() => {
    api.get('/settings').then(res => setSettings(res.data.item)).catch(() => {});
  }, []);

  const logo = settings?.logo || logoSrc;

  return (
    <header className="sticky top-0 z-40 w-full">
      <nav className="bg-navy text-white shadow-md">
        <div className="container-page flex items-center justify-between py-3">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold bg-white overflow-hidden">
              <img src={logo} alt={t('ECPR Logo')} className="h-full w-full object-cover" />
            </div>
            <div className="leading-tight">
              <div className="font-serif text-lg font-bold text-white">ECPR</div>
              <div className="hidden text-[11px] tracking-wide text-gray-300 sm:block">{t('churchName')}</div>
            </div>
          </Link>

          <div className="hidden items-center gap-2 lg:flex">
            <Link to="/" className="px-3 py-2 text-[14px] font-medium text-white hover:text-white/70">{t('home')}</Link>
            {menus.map((m) => (
              m.children ? (
                <div key={m.label} className="relative" onMouseEnter={() => setDropdown(m.label)} onMouseLeave={() => setDropdown(null)}>
                  <button
                    type="button"
                    onClick={() => setDropdown(dropdown === m.label ? null : m.label)}
                    className="flex items-center gap-1.5 px-3 py-2 text-[14px] font-medium text-white hover:text-white/70"
                  >
                    {t(m.label)} <span className="text-xs">▾</span>
                  </button>
                  {dropdown === m.label && (
                    <div className="absolute left-0 top-full min-w-[180px] bg-navy py-2">
                      {m.children.map((c) => (
                        <Link key={c.to} to={c.to} onClick={() => setDropdown(null)} className="block px-4 py-2 text-sm text-white hover:text-white/70">
                          {t(c.label)}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link key={m.label} to={m.to} className="px-3 py-2 text-[14px] font-medium text-white hover:text-white/70">{t(m.label)}</Link>
              )
            ))}
            <Link to="/portal" className="ml-1 rounded border border-gold/40 px-2.5 py-2 text-[13px] font-semibold text-gold transition hover:bg-gold hover:text-navy">{t('myEcpr')}</Link>
            <Link to="/donate" className="ml-1 btn-primary px-3.5 py-2 text-[13px]">{t('donate')}</Link>
          </div>

          <button className="rounded p-2 text-white hover:bg-white/10 lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? t('Close menu') : t('Open menu')}>
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        {open && (
          <div className="border-t border-white/10 bg-navy lg:hidden">
            <div className="container-page flex flex-col py-3">
              <Link to="/" onClick={() => setOpen(false)} className="px-3 py-2 text-sm text-white">{t('home')}</Link>
              {menus.map((m) => (
                m.children ? (
                  <div key={m.label}>
                    <p className="px-3 py-2 text-sm font-semibold text-white">{t(m.label)}</p>
                    {m.children.map((c) => (
                      <Link key={c.to} to={c.to} onClick={() => setOpen(false)} className="px-6 py-2 text-sm text-white">{t(c.label)}</Link>
                    ))}
                  </div>
                ) : (
                  <Link key={m.label} to={m.to} onClick={() => setOpen(false)} className="px-3 py-2 text-sm text-white">{t(m.label)}</Link>
                )
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/portal" onClick={() => setOpen(false)} className="btn-outline border-gold text-gold text-center text-sm">{t('myEcpr')}</Link>
                <Link to="/donate" onClick={() => setOpen(false)} className="btn-primary text-center text-sm">{t('donate')}</Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
