import { useEffect, useState } from 'react';
import { CalendarDays, Newspaper, HandHeart, FolderKanban, Mail, HeartHandshake, BadgeDollarSign, Users } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDateTime } from '../../utils/format';

const cards = [
  { key: 'totalEvents', label: 'Total Events', icon: CalendarDays, color: 'bg-navy' },
  { key: 'totalPublishedNews', label: 'Published News', icon: Newspaper, color: 'bg-burgundy' },
  { key: 'totalMinistries', label: 'Ministries', icon: HandHeart, color: 'bg-navy' },
  { key: 'totalProjects', label: 'Projects', icon: FolderKanban, color: 'bg-burgundy' },
  { key: 'totalMessages', label: 'Messages', icon: Mail, color: 'bg-navy' },
  { key: 'totalPrayerRequests', label: 'Prayer Requests', icon: HeartHandshake, color: 'bg-burgundy' },
  { key: 'totalDonations', label: 'Donation Records', icon: BadgeDollarSign, color: 'bg-navy' },
  { key: 'totalAdmins', label: 'Users', icon: Users, color: 'bg-burgundy' },
];

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard')
      .then((r) => setData(r.data))
      .catch((e) => setError(e?.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;
  if (error) return <div className="card p-6 text-danger">{error}</div>;

  const stats = data?.stats || {};
  const recent = data?.recent || { messages: [], prayerRequests: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-navy">Dashboard</h1>
        <p className="text-mutedtext">Overview of ECPR church and administrative activity.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.key} className="card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-mutedtext">{c.label}</p>
                  <p className="mt-2 text-3xl font-bold text-navy">{stats[c.key] ?? 0}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${c.color} text-white`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-semibold text-navy">Recent Contact Messages</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr className="border-b text-left text-mutedtext"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Subject</th><th className="py-2">Date</th></tr></thead>
              <tbody>
                {recent.messages.length === 0 ? <tr><td colSpan="3" className="py-4 text-mutedtext">No messages yet.</td></tr> : recent.messages.map((m) => (
                  <tr key={m._id} className="border-b last:border-0">
                    <td className="py-2 pr-3 text-navy">{m.fullName}</td>
                    <td className="py-2 pr-3 text-mutedtext">{m.subject}</td>
                    <td className="py-2 text-mutedtext">{formatDateTime(m.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-navy">Recent Prayer Requests</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr className="border-b text-left text-mutedtext"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Status</th><th className="py-2">Date</th></tr></thead>
              <tbody>
                {recent.prayerRequests.length === 0 ? <tr><td colSpan="3" className="py-4 text-mutedtext">No prayer requests yet.</td></tr> : recent.prayerRequests.map((p) => (
                  <tr key={p._id} className="border-b last:border-0">
                    <td className="py-2 pr-3 text-navy">{p.fullName || 'Anonymous'}</td>
                    <td className="py-2 pr-3 capitalize text-mutedtext">{p.status}</td>
                    <td className="py-2 text-mutedtext">{formatDateTime(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
