import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import ImageUpload from '../../components/ImageUpload';
import { getErrorMessage } from '../../utils/format';

const empty = { name:'', description:'', website:'', isActive:true };

export default function ManagePartners() {
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true);
  const [open,setOpen]=useState(false); const [editing,setEditing]=useState(null);
  const [deleteId,setDeleteId]=useState(null); const [logoFile,setLogoFile]=useState(null);
  const {register,handleSubmit,reset,formState:{isSubmitting}}=useForm({defaultValues:empty});
  const load=async()=>{ setLoading(true); try{ const r=await api.get('/partners'); setItems(r.data.items||[]);}catch(e){toast.error(getErrorMessage(e));}finally{setLoading(false);} };
  useEffect(()=>{load();},[]);
  const openNew=()=>{ setEditing(null); setLogoFile(null); reset(empty); setOpen(true); };
  const openEdit=(it)=>{ setEditing(it); setLogoFile(null); reset({...empty,...it}); setOpen(true); };
  const onSubmit=async(data)=>{ try{ const fd=new FormData(); Object.entries(data).forEach(([k,v])=>fd.append(k,v??'')); if(logoFile) fd.append('logo',logoFile); if(editing) await api.put(`/partners/${editing._id}`,fd,{headers:{'Content-Type':'multipart/form-data'}}); else await api.post('/partners',fd,{headers:{'Content-Type':'multipart/form-data'}}); toast.success(editing?'Partner updated':'Partner added'); setOpen(false); load(); }catch(e){toast.error(getErrorMessage(e));} };
  const onDelete=async()=>{ try{ await api.delete(`/partners/${deleteId}`); toast.success('Partner deleted'); setDeleteId(null); load(); }catch(e){toast.error(getErrorMessage(e));} };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="font-serif text-3xl font-bold text-navy">Manage Partners</h1><p className="text-mutedtext">Manage partner information shown on the website.</p></div><button className="btn-primary" onClick={openNew}>Add Partner</button></div>
      <div className="card overflow-x-auto">{loading?<div className="flex justify-center py-10"><LoadingSpinner/></div>:(<table className="min-w-full text-sm"><thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Website</th><th className="px-4 py-3">Active</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>
        {items.length===0?<tr><td colSpan="4" className="px-4 py-6 text-mutedtext">No partners found.</td></tr>:items.map(it=>(<tr key={it._id} className="border-t"><td className="px-4 py-3 font-medium text-navy">{it.name}</td><td className="px-4 py-3">{it.website || '-'}</td><td className="px-4 py-3">{it.isActive?'Yes':'No'}</td><td className="px-4 py-3 space-x-2"><button className="text-navy underline" onClick={()=>openEdit(it)}>Edit</button><button className="text-danger underline" onClick={()=>setDeleteId(it._id)}>Delete</button></td></tr>))}
      </tbody></table>)}</div>
      <Modal open={open} title={editing?'Edit Partner':'Add Partner'} onClose={()=>setOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><label className="label">Name *</label><input className="input" {...register('name',{required:true})} /></div>
          <div><label className="label">Description</label><textarea className="input" rows="3" {...register('description')} /></div>
          <div><label className="label">Website</label><input className="input" {...register('website')} placeholder="https://..." /></div>
          <label className="flex items-center gap-2 text-sm text-navy"><input type="checkbox" {...register('isActive')} /> Active</label>
          <ImageUpload label="Logo" value={logoFile || editing?.logo || ''} onChange={setLogoFile} />
          <div className="flex justify-end gap-3"><button type="button" className="btn-outline" onClick={()=>setOpen(false)}>Cancel</button><button className="btn-primary" disabled={isSubmitting}>{isSubmitting?'Saving...':'Save'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete Partner" message="This partner will be permanently deleted." onCancel={()=>setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
}
