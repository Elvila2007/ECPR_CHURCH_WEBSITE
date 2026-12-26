import { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import { BarChart3, PieChart as PieIcon, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDateTime } from '../../utils/format';

const COLORS = ['#14213D', '#6D1F36', '#C6A15B', '#2A9D8F', '#E76F51', '#8D99AE'];

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then((r) => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  const charts = data?.charts || {};
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-navy">Premium Analytics</h1>
        <p className="text-mutedtext">Giving trends, engagement, and operational insights · updated {formatDateTime(new Date())}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 font-serif text-lg font-bold text-navy"><TrendingUp size={18} className="text-burgundy" /> Verified Giving by Month</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.donationsByMonth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} />
                <Tooltip formatter={(v) => Number(v).toLocaleString() + ' RWF'} />
                <Bar dataKey="amount" name="Amount (RWF)" fill="#C6A15B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 font-serif text-lg font-bold text-navy"><PieIcon size={18} className="text-burgundy" /> Giving by Payment Method</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.donationsByMethod || []} dataKey="amount" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {(charts.donationsByMethod || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => Number(v).toLocaleString() + ' RWF'} /><Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 font-serif text-lg font-bold text-navy"><BarChart3 size={18} className="text-burgundy" /> Events per Month</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.eventsByMonth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} />
                <Tooltip /><Bar dataKey="count" name="Events" fill="#6D1F36" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="mb-4 flex items-center gap-2 font-serif text-lg font-bold text-navy"><PieIcon size={18} className="text-burgundy" /> Donation Status Breakdown</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.donationsByStatus || []} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {(charts.donationsByStatus || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
