import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';
import LoadingSpinner from './LoadingSpinner';
import { getErrorMessage } from '../utils/format';

const AdminResourceManager = ({ title, subtitle, endpoint, fields, columns, empty }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get(endpoint);
      setItems(r.data.items || []);
    } catch (e) { toast.error(getErrorMessage(e)); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [endpoint]);

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (it) => { setEditing(it); setForm({ ...empty, ...it }); setOpen(true); };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form };
    fields.forEach((f) => {
      if (f.type === 'number' || f.type === 'checkbox') payload[f.name] = f.type === 'checkbox' ? !!form[f.name] : Number(form[f.name] || 0);
    });
    try {
      if (editing) await api.put(`${endpoint}/${editing._id}`, payload);
      else await api.post(endpoint, payload);
      toast.success(editing ? `${title} updated` : `${title} created`);
      setOpen(false);
      load();
    } catch (err) { toast.error(getErrorMessage(err)); } finally { setSaving(false); }
  };

  const onDelete = async () => {
    try {
      await api.delete(`${endpoint}/${deleteId}`);
      toast.success(`${title} deleted`);
      setDeleteId(null);
      load();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const formatVal = (item, col) => {
    let v = item[col.name];
    if (col.type === 'date' && v) v = new Date(v).toLocaleDateString();
    if (col.type === 'bool') v = v ? 'Yes' : 'No';
    return v || '-';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-navy">Manage {title}</h1>
          <p className="text-mutedtext">{subtitle}</p>
        </div>
        <button className="btn-primary" onClick={openNew}>Add {title.replace(/s$/, '')}</button>
      </div>
      <div className="card overflow-x-auto">
        {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : (
          <table className="min-w-full text-sm">
            <thead className="bg-lightgrey text-left text-navy">
              <tr>
                {columns.map((c) => <th key={c.name} className="px-4 py-3">{c.label}</th>)}
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? <tr><td colSpan={columns.length + 1} className="px-4 py-6 text-mutedtext">No {title.toLowerCase()} found.</td></tr> : items.map((it) => (
                <tr key={it._id} className="border-t">
                  {columns.map((c) => <td key={c.name} className="max-w-[220px] truncate px-4 py-3">{formatVal(it, c)}</td>)}
                  <td className="space-x-2 px-4 py-3 whitespace-nowrap">
                    <button className="text-navy underline" onClick={() => openEdit(it)}>Edit</button>
                    <button className="text-danger underline" onClick={() => setDeleteId(it._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Modal open={open} title={editing ? `Edit ${title.replace(/s$/, '')}` : `Add ${title.replace(/s$/, '')}`} onClose={() => setOpen(false)} maxWidth="max-w-2xl">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.name} className={f.full || f.type === 'checkbox' ? 'sm:col-span-2' : ''}>
                {f.type === 'checkbox' ? (
                  <label className="flex items-center gap-2 text-sm text-navy">
                    <input type="checkbox" checked={!!form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })} className="h-4 w-4 accent-[#6D1F36]" /> {f.label}
                  </label>
                ) : (
                  <>
                    <label className="label">{f.label}{f.required ? ' *' : ''}</label>
                    {f.type === 'textarea' ? (
                      <textarea rows={3} className="input" required={f.required} value={form[f.name] ?? ''} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                    ) : f.type === 'select' ? (
                      <select className="input" required={f.required} value={form[f.name] ?? ''} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}>
                        <option value="">—</option>
                        {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input
                        className="input"
                        type={f.type === 'number' ? 'number' : f.type === 'datetime' ? 'datetime-local' : 'text'}
                        required={f.required}
                        value={form[f.name] ?? ''}
                        onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                        placeholder={f.placeholder || ''}
                      />
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title={`Delete ${title.replace(/s$/, '')}`} message={`This ${title.replace(/s$/, '').toLowerCase()} will be permanently deleted.`} onCancel={() => setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
};

export default AdminResourceManager;
