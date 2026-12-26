import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/ConfirmDialog';
import { getErrorMessage } from '../../utils/format';

export default function ManageRsvps() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [eventId, setEventId] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get('/rsvps', { params: eventId ? { eventId } : {} });
      setItems(r.data.items || []);
    } catch (e) { toast.error(getErrorMessage(e)); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [eventId]);

  const onDelete = async () => {
    try {
      await api.delete(`/rsvps/${deleteId}`);
      toast.success('RSVP removed');
      setDeleteId(null);
      load();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const guests = items.reduce((n, r) => n + (r.guests || 1), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-navy">Event RSVPs</h1>
          <p className="text-mutedtext">{items.length} registrations · {guests} expected guests</p>
        </div>
        <input className="input max-w-xs" placeholder="Filter by event ID" value={eventId} onChange={(e) => setEventId(e.target.value)} />
      </div>
      <div className="card overflow-x-auto">
        {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : (
          <table className="min-w-full text-sm">
            <thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Event</th><th className="px-4 py-3">Guests</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody>
              {items.length === 0 ? <tr><td colSpan="6" className="px-4 py-6 text-mutedtext">No RSVPs yet.</td></tr> : items.map((r) => (
                <tr key={r._id} className="border-t">
                  <td className="px-4 py-3 font-medium text-navy">{r.fullName}</td>
                  <td className="px-4 py-3">{r.email}<br /><span className="text-xs text-mutedtext">{r.phone}</span></td>
                  <td className="px-4 py-3">{r.eventId?.title || '-'}</td>
                  <td className="px-4 py-3">{r.guests}</td>
                  <td className="px-4 py-3">{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><button className="text-danger underline" onClick={() => setDeleteId(r._id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <ConfirmDialog open={!!deleteId} title="Delete RSVP" message="This registration will be permanently removed." onCancel={() => setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
}
