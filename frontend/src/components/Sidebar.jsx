import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Church, CalendarDays, Video, BadgeDollarSign, Mail, HeartHandshake, UserCog, Settings, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const logoSrc = '/logo/ecpr-logo.png';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/profile', label: 'Church Profile', icon: Church },
  { to: '/admin/events', label: 'Events', icon: CalendarDays },
  { to: '/admin/sermons', label: 'Sermons', icon: Video },
  { to: '/admin/donations', label: 'Donations', icon: BadgeDollarSign },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/prayer-requests', label: 'Prayer Requests', icon: HeartHandshake },
  { to: '/admin/users', label: 'Users', icon: UserCog, roles: ['superadmin', 'admin'] },
  { to: '/admin/settings', label: 'Settings', icon: Settings, roles: ['superadmin', 'admin'] },
];

const Sidebar = ({ open, onClose }) => {
  const { user } = useAuth();
  const filtered = links.filter(l => !l.roles || l.roles.includes(user?.role));
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-navy text-white transition-transform duration-200 lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-3">
            <img src={logoSrc} alt="ECPR Logo" className="h-10 w-10 rounded-full border border-gold bg-white object-cover" />
            <div>
              <div className="font-serif text-base font-bold text-gold">ECPR Admin</div>
              <div className="text-[10px] text-gray-300">Management System</div>
            </div>
          </div>
          <button className="rounded p-1 hover:bg-white/10 lg:hidden" onClick={onClose} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav className="h-[calc(100vh-4rem)] overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {filtered.map((l) => {
              const Icon = l.icon;
              return (
                <li key={l.to}>
                  <NavLink to={l.to} onClick={onClose} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-gold text-navy' : 'text-gray-200 hover:bg-white/10 hover:text-white'}`}>
                    <Icon size={18} />
                    <span>{l.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
