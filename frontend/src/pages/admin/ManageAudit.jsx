import { useEffect, useState } from 'react';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getErrorMessage } from '../../utils/format';

export default function ManageAudit() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resource, setResource] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get('/audit', { params: resource ? { resource } : {} });
      setItems(r.data.items || []);
    } catch (e) { toast.error(getErrorMessage(e)); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [resource]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck size={26} className="text-burgundy" />
          <div><h1 className="font-serif text-3xl font-bold text-navy">Activity Audit Log</h1><p className="text-mutedtext">Who changed what, and when.</p></div>
        </div>
        <div className="flex gap-2">
          <select className="input" value={resource} onChange={(e) => setResource(e.target.value)}>
            <option value="">All resources</option>
            {['events', 'news', 'projects', 'donations', 'sermons', 'campaigns', 'slides', 'settings'].map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <button className="btn-outline" onClick={load} title="Refresh"><RefreshCw size={16} /></button>
        </div>
      </div>
      <div className="card overflow-x-auto">
        {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : (
          <table className="min-w-full text-sm">
            <thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">When</th><th className="px-4 py-3">User</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Resource</th><th className="px-4 py-3">Details</th></tr></thead>
            <tbody>
              {items.length === 0 ? <tr><td colSpan="5" className="px-4 py-6 text-mutedtext">No activity recorded yet.</td></tr> : items.map((a) => (
                <tr key={a._id} className="border-t">
                  <td className="px-4 py-3 whitespace-nowrap">{new Date(a.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3">{a.userName || a.userId?.name || 'System'}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-ivory px-2.5 py-1 text-xs font-bold uppercase text-burgundy">{a.action}</span></td>
                  <td className="px-4 py-3">{a.resource}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-mutedtext">{a.resourceId || ''} {a.ip ? `· ${a.ip}` : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
