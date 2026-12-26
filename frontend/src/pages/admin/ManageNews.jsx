import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import Pagination from '../../components/Pagination';
import ImageUpload from '../../components/ImageUpload';
import { getErrorMessage, formatDate } from '../../utils/format';

const empty = { title:'', content:'', excerpt:'', category:'General', isPublished:false };

export default function ManageNews() {
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true);
  const [open,setOpen]=useState(false); const [editing,setEditing]=useState(null);
  const [deleteId,setDeleteId]=useState(null); const [page,setPage]=useState(1); const [pages,setPages]=useState(1);
  const [search,setSearch]=useState(''); const [q,setQ]=useState(''); const [imageFile,setImageFile]=useState(null);
  const {register,handleSubmit,reset,formState:{isSubmitting}}=useForm({defaultValues:empty});
  const load=async()=>{ setLoading(true); try{ const r=await api.get(`/news?page=${page}&limit=10&search=${encodeURIComponent(q)}`); setItems(r.data.items||[]); setPages(r.data.pages||1);}catch(e){toast.error(getErrorMessage(e));}finally{setLoading(false);} };
  useEffect(()=>{load();},[page,q]);
  const openNew=()=>{ setEditing(null); setImageFile(null); reset(empty); setOpen(true); };
  const openEdit=(it)=>{ setEditing(it); setImageFile(null); reset({...empty,...it}); setOpen(true); };
  const onSubmit=async(data)=>{ try{ const fd=new FormData(); Object.entries(data).forEach(([k,v])=>fd.append(k, v ?? '')); if(imageFile) fd.append('featuredImage', imageFile); if(editing) await api.put(`/news/${editing._id}`, fd, {headers:{'Content-Type':'multipart/form-data'}}); else await api.post('/news', fd, {headers:{'Content-Type':'multipart/form-data'}}); toast.success(editing?'News updated':'News created'); setOpen(false); load(); }catch(e){toast.error(getErrorMessage(e));} };
  const onDelete=async()=>{ try{ await api.delete(`/news/${deleteId}`); toast.success('News deleted'); setDeleteId(null); load(); }catch(e){toast.error(getErrorMessage(e));} };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="font-serif text-3xl font-bold text-navy">Manage News</h1><p className="text-mutedtext">Create and publish news and announcements.</p></div><button className="btn-primary" onClick={openNew}>Add News</button></div>
      <div className="card p-4"><form onSubmit={(e)=>{e.preventDefault(); setPage(1); setQ(search);}} className="flex gap-2 max-w-md"><input className="input" placeholder="Search news..." value={search} onChange={e=>setSearch(e.target.value)} /><button className="btn-secondary">Search</button></form></div>
      <div className="card overflow-x-auto">{loading?<div className="flex justify-center py-10"><LoadingSpinner/></div>:(<table className="min-w-full text-sm"><thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Published</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>
        {items.length===0?<tr><td colSpan="5" className="px-4 py-6 text-mutedtext">No news articles found.</td></tr>:items.map(it=>(<tr key={it._id} className="border-t"><td className="px-4 py-3 font-medium text-navy">{it.title}</td><td className="px-4 py-3">{it.category}</td><td className="px-4 py-3">{it.isPublished ? 'Yes' : 'No'}</td><td className="px-4 py-3">{formatDate(it.publishedAt || it.createdAt)}</td><td className="px-4 py-3 space-x-2"><button className="text-navy underline" onClick={()=>openEdit(it)}>Edit</button><button className="text-danger underline" onClick={()=>setDeleteId(it._id)}>Delete</button></td></tr>))}
      </tbody></table>)}</div>
      <Pagination page={page} pages={pages} onChange={setPage} />
      <Modal open={open} title={editing?'Edit News':'Add News'} onClose={()=>setOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><label className="label">Title *</label><input className="input" {...register('title',{required:true})} /></div>
          <div className="grid gap-4 md:grid-cols-2"><div><label className="label">Category</label><input className="input" {...register('category')} placeholder="General" /></div><label className="mt-7 flex items-center gap-2 text-sm text-navy"><input type="checkbox" {...register('isPublished')} /> Publish this article</label></div>
          <div><label className="label">Excerpt</label><textarea className="input" rows="2" {...register('excerpt')} /></div>
          <div><label className="label">Content *</label><textarea className="input" rows="8" {...register('content',{required:true})} /></div>
          <ImageUpload label="Featured Image" value={imageFile || editing?.featuredImage || ''} onChange={setImageFile} />
          <div className="flex justify-end gap-3"><button type="button" className="btn-outline" onClick={()=>setOpen(false)}>Cancel</button><button className="btn-primary" disabled={isSubmitting}>{isSubmitting?'Saving...':'Save'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete News" message="This news article will be permanently deleted." onCancel={()=>setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
}
