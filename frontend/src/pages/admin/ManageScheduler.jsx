import { useEffect, useState } from 'react';
import { CalendarClock, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getErrorMessage } from '../../utils/format';

const empty = { title: '', target: 'news', publishAt: '', payload: {} };

export default function ManageScheduler() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [payloadText, setPayloadText] = useState('{\n  "title": "",\n  "content": ""\n}');
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { const r = await api.get('/scheduler'); setItems(r.data.items || []); }
    catch (e) { toast.error(getErrorMessage(e)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    let payload;
    try { payload = JSON.parse(payloadText); } catch { return toast.error('Payload must be valid JSON'); }
    setSaving(true);
    try {
      await api.post('/scheduler', { ...form, publishAt: new Date(form.publishAt).toISOString(), payload });
      toast.success('Publishing scheduled');
      setOpen(false); setForm(empty); load();
    } catch (err) { toast.error(getErrorMessage(err)); } finally { setSaving(false); }
  };

  const runNow = async () => {
    try {
      const r = await api.get('/scheduler');
      toast.success(`Scheduler checked (${r.data.items?.length || 0} jobs)`);
      load();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const onDelete = async () => {
    try { await api.delete(`/scheduler/${deleteId}`); toast.success('Scheduled job deleted'); setDeleteId(null); load(); }
    catch (e) { toast.error(getErrorMessage(e)); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CalendarClock size={26} className="text-burgundy" />
          <div><h1 className="font-serif text-3xl font-bold text-navy">Scheduled Publishing</h1><p className="text-mutedtext">Queue news, events, and sermons to go live automatically.</p></div>
        </div>
        <div className="flex gap-2">
          <button className="btn-outline" onClick={runNow}><Play size={16} /> Run due now</button>
          <button className="btn-primary" onClick={() => setOpen(true)}>Schedule post</button>
        </div>
      </div>
      <div className="card overflow-x-auto">
        {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : (
          <table className="min-w-full text-sm">
            <thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Target</th><th className="px-4 py-3">Publish at</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody>
              {items.length === 0 ? <tr><td colSpan="5" className="px-4 py-6 text-mutedtext">No scheduled posts.</td></tr> : items.map((j) => (
                <tr key={j._id} className="border-t">
                  <td className="px-4 py-3 font-medium text-navy">{j.title}</td>
                  <td className="px-4 py-3 capitalize">{j.target}</td>
                  <td className="px-4 py-3">{new Date(j.publishAt).toLocaleString()}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase ${j.status === 'published' ? 'bg-success/10 text-success' : j.status === 'cancelled' ? 'bg-danger/10 text-danger' : 'bg-gold/20 text-navy'}`}>{j.status}</span></td>
                  <td className="px-4 py-3"><button className="text-danger underline" onClick={() => setDeleteId(j._id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Modal open={open} title="Schedule post" onClose={() => setOpen(false)} maxWidth="max-w-2xl">
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Title *</label><input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Target *</label><select className="input" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })}><option value="news">News</option><option value="event">Event</option><option value="sermon">Sermon</option></select></div>
            <div><label className="label">Publish at *</label><input className="input" type="datetime-local" required value={form.publishAt} onChange={(e) => setForm({ ...form, publishAt: e.target.value })} /></div>
          </div>
          <div><label className="label">Content payload (JSON) *</label><textarea className="input font-mono text-xs" rows={8} value={payloadText} onChange={(e) => setPayloadText(e.target.value)} /></div>
          <div className="flex justify-end gap-3"><button type="button" className="btn-outline" onClick={() => setOpen(false)}>Cancel</button><button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Schedule'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete scheduled job" message="This scheduled post will not be published." onCancel={() => setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
}
