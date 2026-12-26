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

const empty = { title:'', description:'', location:'', eventDate:'', startTime:'', endTime:'', organizer:'', registrationDetails:'', status:'upcoming' };

export default function ManageEvents() {
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true);
  const [open,setOpen]=useState(false); const [editing,setEditing]=useState(null);
  const [deleteId,setDeleteId]=useState(null); const [page,setPage]=useState(1); const [pages,setPages]=useState(1);
  const [search,setSearch]=useState(''); const [q,setQ]=useState(''); const [imageFile,setImageFile]=useState(null);
  const {register,handleSubmit,reset,formState:{isSubmitting}}=useForm({defaultValues:empty});
  const load=async()=>{ setLoading(true); try{ const r=await api.get(`/events?page=${page}&limit=10&search=${encodeURIComponent(q)}`); setItems(r.data.items||[]); setPages(r.data.pages||1);}catch(e){toast.error(getErrorMessage(e));}finally{setLoading(false);} };
  useEffect(()=>{load();},[page,q]);
  const fmt=(d)=> d ? new Date(d).toISOString().slice(0,10) : '';
  const openNew=()=>{ setEditing(null); setImageFile(null); reset(empty); setOpen(true); };
  const openEdit=(it)=>{ setEditing(it); setImageFile(null); reset({...empty,...it, eventDate:fmt(it.eventDate)}); setOpen(true); };
  const onSubmit=async(data)=>{ try{ const fd=new FormData(); Object.entries(data).forEach(([k,v])=>fd.append(k,v??'')); if(imageFile) fd.append('image',imageFile); if(editing) await api.put(`/events/${editing._id}`,fd,{headers:{'Content-Type':'multipart/form-data'}}); else await api.post('/events',fd,{headers:{'Content-Type':'multipart/form-data'}}); toast.success(editing?'Event updated':'Event created'); setOpen(false); load(); }catch(e){toast.error(getErrorMessage(e));} };
  const onDelete=async()=>{ try{ await api.delete(`/events/${deleteId}`); toast.success('Event deleted'); setDeleteId(null); load(); }catch(e){toast.error(getErrorMessage(e));} };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="font-serif text-3xl font-bold text-navy">Manage Events</h1><p className="text-mutedtext">Create and manage church events.</p></div><button className="btn-primary" onClick={openNew}>Add Event</button></div>
      <div className="card p-4"><form onSubmit={(e)=>{e.preventDefault(); setPage(1); setQ(search);}} className="flex gap-2 max-w-md"><input className="input" placeholder="Search events..." value={search} onChange={e=>setSearch(e.target.value)} /><button className="btn-secondary">Search</button></form></div>
      <div className="card overflow-x-auto">{loading?<div className="flex justify-center py-10"><LoadingSpinner/></div>:(<table className="min-w-full text-sm"><thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>
        {items.length===0?<tr><td colSpan="5" className="px-4 py-6 text-mutedtext">No events found.</td></tr>:items.map(it=>(<tr key={it._id} className="border-t"><td className="px-4 py-3 font-medium text-navy">{it.title}</td><td className="px-4 py-3">{formatDate(it.eventDate)}</td><td className="px-4 py-3">{it.location || '-'}</td><td className="px-4 py-3 capitalize">{it.status}</td><td className="px-4 py-3 space-x-2"><button className="text-navy underline" onClick={()=>openEdit(it)}>Edit</button><button className="text-danger underline" onClick={()=>setDeleteId(it._id)}>Delete</button></td></tr>))}
      </tbody></table>)}</div>
      <Pagination page={page} pages={pages} onChange={setPage} />
      <Modal open={open} title={editing?'Edit Event':'Add Event'} onClose={()=>setOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><label className="label">Title *</label><input className="input" {...register('title',{required:true})} /></div>
          <div><label className="label">Description *</label><textarea className="input" rows="4" {...register('description',{required:true})} /></div>
          <div className="grid gap-4 md:grid-cols-2"><div><label className="label">Location</label><input className="input" {...register('location')} /></div><div><label className="label">Organizer</label><input className="input" {...register('organizer')} /></div></div>
          <div className="grid gap-4 md:grid-cols-3"><div><label className="label">Event Date *</label><input type="date" className="input" {...register('eventDate',{required:true})} /></div><div><label className="label">Start Time</label><input type="time" className="input" {...register('startTime')} /></div><div><label className="label">End Time</label><input type="time" className="input" {...register('endTime')} /></div></div>
          <div className="grid gap-4 md:grid-cols-2"><div><label className="label">Status</label><select className="input" {...register('status')}><option value="upcoming">Upcoming</option><option value="past">Past</option><option value="cancelled">Cancelled</option></select></div><div><label className="label">Registration Details</label><input className="input" {...register('registrationDetails')} /></div></div>
          <ImageUpload label="Event Image" value={imageFile || editing?.image || ''} onChange={setImageFile} />
          <div className="flex justify-end gap-3"><button type="button" className="btn-outline" onClick={()=>setOpen(false)}>Cancel</button><button className="btn-primary" disabled={isSubmitting}>{isSubmitting?'Saving...':'Save'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete Event" message="This event will be permanently deleted." onCancel={()=>setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
}
