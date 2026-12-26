import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import FileUploader from '../../components/FileUploader';
import api from '../../services/api';

const empty = { title: '', description: '', category: 'Worship', mediaType: 'image', mediaUrl: '', isPublished: true };

const ManageGallery = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');

  const load = async () => { setLoading(true); try { const r = await api.get('/gallery'); setItems(r.data.items || []); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const openNew = () => { setEditing(null); setFile(null); setForm(empty); setOpen(true); };
  const openEdit = (it) => { setEditing(it._id); setFile(null); setForm({ ...empty, ...it }); setOpen(true); };
  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v ?? ''));
      if (file) fd.append('file', file);
      const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editing) await api.put(`/gallery/${editing}`, fd, cfg);
      else await api.post('/gallery', fd, cfg);
      setOpen(false);
      load();
    } catch (err) { setMsg(err?.response?.data?.message || 'Save failed'); }
  };
  const del = async (id) => { if (!confirm('Delete this gallery item?')) return; await api.delete(`/gallery/${id}`); load(); };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-navy">Gallery</h1>
          <p className="text-mutedtext">Manage photos and video highlights.</p>
        </div>
        <button onClick={openNew} className="btn-primary"><Plus size={16} /> Add Item</button>
      </div>
      <div className="card overflow-x-auto p-4">
        {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : (
          <table className="min-w-full text-sm">
            <thead><tr className="border-b text-left text-mutedtext"><th className="py-2 pr-3">Title</th><th className="py-2 pr-3">Category</th><th className="py-2 pr-3">Type</th><th className="py-2">Actions</th></tr></thead>
            <tbody>
              {items.length === 0 ? <tr><td colSpan="4" className="py-4 text-mutedtext">No gallery items.</td></tr> : items.map(it => (
                <tr key={it._id} className="border-b last:border-0">
                  <td className="py-2 pr-3 text-navy font-medium">{it.title}</td>
                  <td className="py-2 pr-3">{it.category}</td>
                  <td className="py-2 pr-3 capitalize">{it.mediaType}</td>
                  <td className="py-2"><div className="flex gap-2"><button onClick={() => openEdit(it)} className="rounded p-2 text-navy hover:bg-lightgrey"><Pencil size={16} /></button><button onClick={() => del(it._id)} className="rounded p-2 text-danger hover:bg-red-50"><Trash2 size={16} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Gallery Item' : 'Add Gallery Item'}>
        <form onSubmit={save} className="space-y-4">
          {msg && <p className="text-sm text-danger">{msg}</p>}
          <div className="grid gap-4 md:grid-cols-2">
            <div><label className="label">Title *</label><input className="input" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} required /></div>
            <div><label className="label">Category</label><input className="input" value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} /></div>
            <div><label className="label">Media Type</label><select className="input" value={form.mediaType} onChange={(e)=>setForm({...form,mediaType:e.target.value})}><option value="image">Image</option><option value="video">Video</option></select></div>
          </div>
          <div><label className="label">Description</label><textarea className="input" rows="3" value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} /></div>
          <FileUploader
            label={form.mediaType === 'video' ? 'Upload Video' : 'Upload Image'}
            value={form.mediaUrl}
            onChange={(url) => setForm({ ...form, mediaUrl: url })}
            onFileSelect={setFile}
            accept={form.mediaType === 'video' ? 'video/*' : 'image/*'}
          />
          <div className="flex justify-end gap-3"><button type="button" onClick={()=>setOpen(false)} className="btn-outline">Cancel</button><button type="submit" className="btn-primary">Save</button></div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageGallery;
