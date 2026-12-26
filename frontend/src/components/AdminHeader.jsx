import { Menu, LogOut, Bell, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const logoSrc = '/logo/ecpr-logo.png';

const AdminHeader = ({ onMenu }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => { await logout(); navigate('/admin/login'); };
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 shadow-sm">
      <div className="flex items-center gap-3">
        <button className="rounded p-2 text-navy hover:bg-lightgrey lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={22} /></button>
        <img src={logoSrc} alt="ECPR Logo" className="hidden h-10 w-10 rounded-full border border-gold object-cover sm:block" />
        <div>
          <h2 className="text-sm font-semibold text-navy sm:text-base">ECPR Administration</h2>
          <p className="hidden text-xs text-mutedtext sm:block">Church Management & Information System</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-md bg-ivory px-3 py-1.5 text-sm text-navy md:flex">
          <Bell size={16} className="text-burgundy" />
          <span>Welcome</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-white">
            <UserCircle size={20} />
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold text-navy leading-tight">{user?.fullName || 'Admin'}</div>
            <div className="text-xs capitalize text-mutedtext">{user?.role || 'user'}</div>
          </div>
        </div>
        <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-navy hover:bg-lightgrey">
          <LogOut size={16} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default AdminHeader;
