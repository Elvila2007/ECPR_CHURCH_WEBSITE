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

const empty = { title:'', category:'Social', description:'', objectives:'', beneficiaries:'', location:'', startDate:'', endDate:'', status:'planned', achievements:'', impact:'' };

export default function ManageProjects() {
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true);
  const [open,setOpen]=useState(false); const [editing,setEditing]=useState(null);
  const [deleteId,setDeleteId]=useState(null); const [page,setPage]=useState(1); const [pages,setPages]=useState(1);
  const [search,setSearch]=useState(''); const [q,setQ]=useState(''); const [imageFile,setImageFile]=useState(null);
  const {register,handleSubmit,reset,formState:{isSubmitting}}=useForm({defaultValues:empty});
  const load=async()=>{ setLoading(true); try{ const r=await api.get(`/projects?page=${page}&limit=10&search=${encodeURIComponent(q)}`); setItems(r.data.items||[]); setPages(r.data.pages||1);}catch(e){toast.error(getErrorMessage(e));}finally{setLoading(false);} };
  useEffect(()=>{load();},[page,q]);
  const fmt = (d) => d ? new Date(d).toISOString().slice(0,10) : '';
  const openNew=()=>{ setEditing(null); setImageFile(null); reset(empty); setOpen(true); };
  const openEdit=(it)=>{ setEditing(it); setImageFile(null); reset({...empty,...it, startDate:fmt(it.startDate), endDate:fmt(it.endDate)}); setOpen(true); };
  const onSubmit=async(data)=>{ try{ const fd=new FormData(); Object.entries(data).forEach(([k,v])=>fd.append(k,v??'')); if(imageFile) fd.append('image',imageFile); if(editing) await api.put(`/projects/${editing._id}`,fd,{headers:{'Content-Type':'multipart/form-data'}}); else await api.post('/projects',fd,{headers:{'Content-Type':'multipart/form-data'}}); toast.success(editing?'Project updated':'Project created'); setOpen(false); load(); }catch(e){toast.error(getErrorMessage(e));} };
  const onDelete=async()=>{ try{ await api.delete(`/projects/${deleteId}`); toast.success('Project deleted'); setDeleteId(null); load(); }catch(e){toast.error(getErrorMessage(e));} };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="font-serif text-3xl font-bold text-navy">Manage Projects</h1><p className="text-mutedtext">Manage social, education, and medical development projects.</p></div><button className="btn-primary" onClick={openNew}>Add Project</button></div>
      <div className="card p-4"><form onSubmit={(e)=>{e.preventDefault(); setPage(1); setQ(search);}} className="flex gap-2 max-w-md"><input className="input" placeholder="Search projects..." value={search} onChange={e=>setSearch(e.target.value)} /><button className="btn-secondary">Search</button></form></div>
      <div className="card overflow-x-auto">{loading?<div className="flex justify-center py-10"><LoadingSpinner/></div>:(<table className="min-w-full text-sm"><thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Start</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>
        {items.length===0?<tr><td colSpan="5" className="px-4 py-6 text-mutedtext">No projects found.</td></tr>:items.map(it=>(<tr key={it._id} className="border-t"><td className="px-4 py-3 font-medium text-navy">{it.title}</td><td className="px-4 py-3">{it.category}</td><td className="px-4 py-3 capitalize">{it.status}</td><td className="px-4 py-3">{formatDate(it.startDate)}</td><td className="px-4 py-3 space-x-2"><button className="text-navy underline" onClick={()=>openEdit(it)}>Edit</button><button className="text-danger underline" onClick={()=>setDeleteId(it._id)}>Delete</button></td></tr>))}
      </tbody></table>)}</div>
      <Pagination page={page} pages={pages} onChange={setPage} />
      <Modal open={open} title={editing?'Edit Project':'Add Project'} onClose={()=>setOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><label className="label">Title *</label><input className="input" {...register('title',{required:true})} /></div>
          <div className="grid gap-4 md:grid-cols-2"><div><label className="label">Category *</label><select className="input" {...register('category')}><option>Social</option><option>Education</option><option>Medical</option><option>Other</option></select></div><div><label className="label">Status</label><select className="input" {...register('status')}><option value="planned">Planned</option><option value="ongoing">Ongoing</option><option value="completed">Completed</option></select></div></div>
          <div><label className="label">Description *</label><textarea className="input" rows="4" {...register('description',{required:true})} /></div>
          <div className="grid gap-4 md:grid-cols-2"><div><label className="label">Objectives</label><textarea className="input" rows="3" {...register('objectives')} /></div><div><label className="label">Beneficiaries</label><textarea className="input" rows="3" {...register('beneficiaries')} /></div></div>
          <div className="grid gap-4 md:grid-cols-3"><div><label className="label">Location</label><input className="input" {...register('location')} /></div><div><label className="label">Start Date</label><input type="date" className="input" {...register('startDate')} /></div><div><label className="label">End Date</label><input type="date" className="input" {...register('endDate')} /></div></div>
          <div className="grid gap-4 md:grid-cols-2"><div><label className="label">Achievements</label><textarea className="input" rows="3" {...register('achievements')} /></div><div><label className="label">Impact</label><textarea className="input" rows="3" {...register('impact')} /></div></div>
          <ImageUpload label="Project Image" value={imageFile || editing?.image || ''} onChange={setImageFile} />
          <div className="flex justify-end gap-3"><button type="button" className="btn-outline" onClick={()=>setOpen(false)}>Cancel</button><button className="btn-primary" disabled={isSubmitting}>{isSubmitting?'Saving...':'Save'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete Project" message="This project will be permanently deleted." onCancel={()=>setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
}
