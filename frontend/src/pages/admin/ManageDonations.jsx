import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import Pagination from '../../components/Pagination';
import { getErrorMessage, formatDate } from '../../utils/format';

const empty = { donorName:'', donorEmail:'', campaign:'', amount:'', currency:'RWF', paymentMethod:'', transactionReference:'', paymentStatus:'pending', donationDate:'' };

export default function ManageDonations() {
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true);
  const [open,setOpen]=useState(false); const [editing,setEditing]=useState(null);
  const [deleteId,setDeleteId]=useState(null); const [page,setPage]=useState(1); const [pages,setPages]=useState(1);
  const [q,setQ]=useState(''); const [search,setSearch]=useState('');
  const {register,handleSubmit,reset,formState:{isSubmitting}}=useForm({defaultValues:empty});
  const load=async()=>{ setLoading(true); try{ const params=new URLSearchParams({page,limit:10}); if(q) params.set('search',q); const r=await api.get(`/donations?${params}`); setItems(r.data.items||[]); setPages(r.data.pages||1);}catch(e){toast.error(getErrorMessage(e));}finally{setLoading(false);} };
  useEffect(()=>{load();},[page,q]);
  const fmt=(d)=> d ? new Date(d).toISOString().slice(0,10) : '';
  const openNew=()=>{ setEditing(null); reset({...empty, donationDate: new Date().toISOString().slice(0,10)}); setOpen(true); };
  const openEdit=(it)=>{ setEditing(it); reset({...empty,...it, donationDate:fmt(it.donationDate)}); setOpen(true); };
  const onSubmit=async(data)=>{ try{ const payload={...data, amount:Number(data.amount)}; if(editing) await api.put(`/donations/${editing._id}`, payload); else await api.post('/donations', payload); toast.success(editing?'Donation updated':'Donation recorded'); setOpen(false); load(); }catch(e){toast.error(getErrorMessage(e));} };
  const onDelete=async()=>{ try{ await api.delete(`/donations/${deleteId}`); toast.success('Donation deleted'); setDeleteId(null); load(); }catch(e){toast.error(getErrorMessage(e));} };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="font-serif text-3xl font-bold text-navy">Manage Donations</h1><p className="text-mutedtext">Record and track donation campaigns and received support.</p></div><button className="btn-primary" onClick={openNew}>Add Record</button></div>
      <div className="card p-4"><form onSubmit={(e)=>{e.preventDefault(); setPage(1); setQ(search);}} className="flex gap-2 max-w-md"><input className="input" placeholder="Search donor/campaign/reference..." value={search} onChange={e=>setSearch(e.target.value)} /><button className="btn-secondary">Search</button></form></div>
      <div className="card overflow-x-auto">{loading?<div className="flex justify-center py-10"><LoadingSpinner/></div>:(<table className="min-w-full text-sm"><thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">Donor</th><th className="px-4 py-3">Campaign</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>
        {items.length===0?<tr><td colSpan="6" className="px-4 py-6 text-mutedtext">No donation records found.</td></tr>:items.map(it=>(<tr key={it._id} className="border-t"><td className="px-4 py-3">{it.donorName || 'Anonymous'}</td><td className="px-4 py-3 font-medium text-navy">{it.campaign}</td><td className="px-4 py-3">{Number(it.amount).toLocaleString()} {it.currency}</td><td className="px-4 py-3 capitalize">{it.paymentStatus}</td><td className="px-4 py-3">{formatDate(it.donationDate)}</td><td className="px-4 py-3 space-x-2"><button className="text-navy underline" onClick={()=>openEdit(it)}>Edit</button><button className="text-danger underline" onClick={()=>setDeleteId(it._id)}>Delete</button></td></tr>))}
      </tbody></table>)}</div>
      <Pagination page={page} pages={pages} onChange={setPage} />
      <Modal open={open} title={editing?'Edit Donation Record':'Add Donation Record'} onClose={()=>setOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2"><div><label className="label">Donor Name</label><input className="input" {...register('donorName')} /></div><div><label className="label">Donor Email</label><input className="input" type="email" {...register('donorEmail')} /></div></div>
          <div><label className="label">Campaign / Purpose *</label><input className="input" {...register('campaign',{required:true})} placeholder="e.g. Church development, Medical support" /></div>
          <div className="grid gap-4 md:grid-cols-3"><div><label className="label">Amount *</label><input className="input" type="number" min="0" step="0.01" {...register('amount',{required:true, min:0})} /></div><div><label className="label">Currency</label><input className="input" {...register('currency')} /></div><div><label className="label">Date</label><input className="input" type="date" {...register('donationDate')} /></div></div>
          <div className="grid gap-4 md:grid-cols-3"><div><label className="label">Payment Method</label><input className="input" {...register('paymentMethod')} placeholder="Cash, Mobile money, Bank..." /></div><div><label className="label">Transaction Reference</label><input className="input" {...register('transactionReference')} /></div><div><label className="label">Status</label><select className="input" {...register('paymentStatus')}><option value="pending">Pending</option><option value="received">Received</option><option value="cancelled">Cancelled</option></select></div></div>
          <div className="flex justify-end gap-3"><button type="button" className="btn-outline" onClick={()=>setOpen(false)}>Cancel</button><button className="btn-primary" disabled={isSubmitting}>{isSubmitting?'Saving...':'Save'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete Donation Record" message="This donation record will be permanently deleted." onCancel={()=>setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
}
