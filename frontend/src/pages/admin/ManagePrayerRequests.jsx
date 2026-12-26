import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { getErrorMessage, formatDateTime } from '../../utils/format';

export default function ManagePrayerRequests() {
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true);
  const [page,setPage]=useState(1); const [pages,setPages]=useState(1);
  const [status,setStatus]=useState(''); const [q,setQ]=useState(''); const [search,setSearch]=useState('');
  const [view,setView]=useState(null); const [deleteId,setDeleteId]=useState(null);

  const load=async()=>{ setLoading(true); try{ const params=new URLSearchParams({page,limit:10}); if(status) params.set('status',status); if(q) params.set('search',q); const r=await api.get(`/prayer-requests?${params}`); setItems(r.data.items||[]); setPages(r.data.pages||1);}catch(e){toast.error(getErrorMessage(e));}finally{setLoading(false);} };
  useEffect(()=>{load();},[page,status,q]);

  const updateStatus=async(id,newStatus)=>{ try{ await api.put(`/prayer-requests/${id}`,{status:newStatus}); toast.success('Status updated'); load(); if(view?._id===id) setView(v=>({...v,status:newStatus})); }catch(e){toast.error(getErrorMessage(e));} };
  const onDelete=async()=>{ try{ await api.delete(`/prayer-requests/${deleteId}`); toast.success('Prayer request deleted'); setDeleteId(null); load(); }catch(e){toast.error(getErrorMessage(e));} };

  return (
    <div className="space-y-6">
      <div><h1 className="font-serif text-3xl font-bold text-navy">Prayer Requests</h1><p className="text-mutedtext">Review and manage prayer requests (kept private).</p></div>
      <div className="card p-4 flex flex-wrap gap-3">
        <form onSubmit={(e)=>{e.preventDefault(); setPage(1); setQ(search);}} className="flex gap-2"><input className="input w-64" placeholder="Search name/request..." value={search} onChange={e=>setSearch(e.target.value)} /><button className="btn-secondary">Search</button></form>
        <select className="input w-auto" value={status} onChange={e=>{setPage(1); setStatus(e.target.value);}}><option value="">All statuses</option><option value="pending">Pending</option><option value="in-progress">In Progress</option><option value="completed">Completed</option></select>
      </div>
      <div className="card overflow-x-auto">{loading?<div className="flex justify-center py-10"><LoadingSpinner/></div>:(<table className="min-w-full text-sm"><thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>
        {items.length===0?<tr><td colSpan="5" className="px-4 py-6 text-mutedtext">No prayer requests found.</td></tr>:items.map(it=>(<tr key={it._id} className="border-t"><td className="px-4 py-3 font-medium text-navy">{it.fullName || 'Anonymous'}</td><td className="px-4 py-3">{it.email || it.phone || '-'}</td><td className="px-4 py-3 capitalize">{it.status}</td><td className="px-4 py-3">{formatDateTime(it.createdAt)}</td><td className="px-4 py-3 space-x-2"><button className="text-navy underline" onClick={()=>setView(it)}>View</button><button className="text-danger underline" onClick={()=>setDeleteId(it._id)}>Delete</button></td></tr>))}
      </tbody></table>)}</div>
      <Pagination page={page} pages={pages} onChange={setPage} />
      <Modal open={!!view} title="Prayer Request" onClose={()=>setView(null)}>
        {view && (<div className="space-y-3 text-sm">
          <p><span className="font-semibold text-navy">Name:</span> {view.fullName || 'Anonymous'}</p>
          <p><span className="font-semibold text-navy">Email:</span> {view.email || '-'}</p>
          <p><span className="font-semibold text-navy">Phone:</span> {view.phone || '-'}</p>
          <p><span className="font-semibold text-navy">Date:</span> {formatDateTime(view.createdAt)}</p>
          <div><p className="font-semibold text-navy">Request:</p><p className="mt-1 whitespace-pre-line text-mutedtext">{view.request}</p></div>
          <div className="flex items-center gap-2 pt-2"><span className="font-semibold text-navy">Status:</span>
            <select className="input w-auto" value={view.status} onChange={(e)=>updateStatus(view._id, e.target.value)}><option value="pending">Pending</option><option value="in-progress">In Progress</option><option value="completed">Completed</option></select>
          </div>
          <p className="text-xs text-mutedtext">This request is private and not shown on the public website.</p>
        </div>)}
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete Prayer Request" message="This prayer request will be permanently deleted." onCancel={()=>setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
}
