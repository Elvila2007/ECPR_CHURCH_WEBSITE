import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { getErrorMessage } from '../../utils/format';

const empty = { title: '', sectionNumber: 0, content: '', bibleReferences: '', language: 'en', displayOrder: 0, isPublished: true };

const ManageDoctrine = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({ defaultValues: empty });

  const load = async () => { setLoading(true); try { const r = await api.get('/doctrine'); setItems(r.data.items || []); } catch (e) { toast.error(getErrorMessage(e)); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); reset(empty); setOpen(true); };
  const openEdit = (item) => { setEditing(item); reset({ ...item, bibleReferences: (item.bibleReferences || []).join(', ') }); setOpen(true); };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, sectionNumber: Number(data.sectionNumber)||0, displayOrder: Number(data.displayOrder)||0, isPublished: !!data.isPublished, bibleReferences: data.bibleReferences ? data.bibleReferences.split(',').map(s=>s.trim()).filter(Boolean) : [] };
      if (editing) await api.put(`/doctrine/${editing._id}`, payload);
      else await api.post('/doctrine', payload);
      toast.success(editing ? 'Doctrine updated' : 'Doctrine created');
      setOpen(false); load();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const onDelete = async () => { try { await api.delete(`/doctrine/${deleteId}`); toast.success('Doctrine deleted'); setDeleteId(null); load(); } catch (e) { toast.error(getErrorMessage(e)); } };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="font-serif text-3xl font-bold text-navy">Manage Doctrine</h1><p className="text-mutedtext">Edit beliefs and doctrine content displayed on the public website.</p></div>
        <button className="btn-primary" onClick={openNew}>Add Section</button>
      </div>
      <div className="card overflow-x-auto">
        {loading ? <div className="flex justify-center py-10"><LoadingSpinner /></div> : (
          <table className="min-w-full text-sm">
            <thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">#</th><th className="px-4 py-3">Title</th><th className="px-4 py-3">Lang</th><th className="px-4 py-3">Published</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody>
              {items.length === 0 ? <tr><td colSpan="5" className="px-4 py-6 text-mutedtext">No doctrine sections yet.</td></tr> : items.map((it) => (
                <tr key={it._id} className="border-t">
                  <td className="px-4 py-3">{it.sectionNumber}</td>
                  <td className="px-4 py-3 font-medium text-navy">{it.title}</td>
                  <td className="px-4 py-3 uppercase">{it.language}</td>
                  <td className="px-4 py-3">{it.isPublished ? <span className="text-green-700">Yes</span> : <span className="text-mutedtext">No</span>}</td>
                  <td className="px-4 py-3 space-x-2">
                    <button className="text-navy underline" onClick={() => openEdit(it)}>Edit</button>
                    <button className="text-danger underline" onClick={() => setDeleteId(it._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={open} title={editing ? 'Edit Doctrine Section' : 'Add Doctrine Section'} onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div><label className="label">Section Number</label><input type="number" className="input" {...register('sectionNumber')} /></div>
            <div><label className="label">Display Order</label><input type="number" className="input" {...register('displayOrder')} /></div>
            <div><label className="label">Language</label><select className="input" {...register('language')}><option value="en">English</option><option value="fr">French</option></select></div>
          </div>
          <div><label className="label">Title *</label><input className="input" {...register('title', { required: true })} /></div>
          <div><label className="label">Content *</label><textarea className="input" rows="8" {...register('content', { required: true })} /></div>
          <div><label className="label">Bible References (comma separated)</label><input className="input" {...register('bibleReferences')} placeholder="John 3:16, Romans 10:9" /></div>
          <label className="flex items-center gap-2 text-sm text-navy"><input type="checkbox" {...register('isPublished')} /> Published</label>
          <div className="flex justify-end gap-3"><button type="button" className="btn-outline" onClick={() => setOpen(false)}>Cancel</button><button type="submit" className="btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete Doctrine Section" message="This doctrine section will be permanently deleted." onCancel={() => setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
};

export default ManageDoctrine;
