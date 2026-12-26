import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import Pagination from '../../components/Pagination';
import { getErrorMessage } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';

export default function ManageUsers() {
  const { user } = useAuth();
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true);
  const [open,setOpen]=useState(false); const [deleteId,setDeleteId]=useState(null);
  const [page,setPage]=useState(1); const [pages,setPages]=useState(1);
  const {register,handleSubmit,reset,formState:{isSubmitting}}=useForm();

  const load=async()=>{ setLoading(true); try{ const r=await api.get(`/users?page=${page}&limit=10`); setItems(r.data.items||[]); setPages(r.data.pages||1);}catch(e){toast.error(getErrorMessage(e));}finally{setLoading(false);} };
  useEffect(()=>{load();},[page]);

  const openNew=()=>{ reset({fullName:'', email:'', password:'', role:'editor'}); setOpen(true); };
  const onSubmit=async(data)=>{ try{ await api.post('/auth/register', data); toast.success('User created'); setOpen(false); load(); }catch(e){toast.error(getErrorMessage(e));} };
  const onDelete=async()=>{ try{ await api.delete(`/users/${deleteId}`); toast.success('User deleted'); setDeleteId(null); load(); }catch(e){toast.error(getErrorMessage(e));} };
  const toggleActive=async(it)=>{ try{ await api.put(`/users/${it._id}`, { isActive: !it.isActive }); toast.success('User updated'); load(); }catch(e){toast.error(getErrorMessage(e));} };
  const changeRole=async(it,role)=>{ try{ await api.put(`/users/${it._id}`, { role }); toast.success('Role updated'); load(); }catch(e){toast.error(getErrorMessage(e));} };

  const canManage = user?.role === 'superadmin' || user?.role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="font-serif text-3xl font-bold text-navy">Manage Users</h1><p className="text-mutedtext">Manage administrator accounts and roles.</p></div>{canManage && <button className="btn-primary" onClick={openNew}>Add User</button>}</div>
      {!canManage ? <div className="card p-6 text-mutedtext">Only admins can manage users.</div> : (
        <>
          <div className="card overflow-x-auto">{loading?<div className="flex justify-center py-10"><LoadingSpinner/></div>:(<table className="min-w-full text-sm"><thead className="bg-lightgrey text-left text-navy"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Active</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>
            {items.length===0?<tr><td colSpan="5" className="px-4 py-6 text-mutedtext">No users found.</td></tr>:items.map(it=>(<tr key={it._id} className="border-t"><td className="px-4 py-3 font-medium text-navy">{it.fullName}</td><td className="px-4 py-3">{it.email}</td><td className="px-4 py-3"><select className="input w-auto py-1" value={it.role} disabled={user?.role!=='superadmin'} onChange={(e)=>changeRole(it,e.target.value)}><option value="editor">editor</option><option value="admin">admin</option><option value="superadmin">superadmin</option></select></td><td className="px-4 py-3">{it.isActive?'Yes':'No'}</td><td className="px-4 py-3 space-x-2"><button className="text-navy underline" onClick={()=>toggleActive(it)}>{it.isActive?'Deactivate':'Activate'}</button>{user?.role==='superadmin' && it._id !== user.id && <button className="text-danger underline" onClick={()=>setDeleteId(it._id)}>Delete</button>}</td></tr>))}
          </tbody></table>)}</div>
          <Pagination page={page} pages={pages} onChange={setPage} />
        </>
      )}

      <Modal open={open} title="Add User" onClose={()=>setOpen(false)}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><label className="label">Full Name *</label><input className="input" {...register('fullName',{required:true})} /></div>
          <div><label className="label">Email *</label><input className="input" type="email" {...register('email',{required:true})} /></div>
          <div><label className="label">Password *</label><input className="input" type="password" {...register('password',{required:true, minLength:8})} placeholder="Min 8 chars, upper/lower/number" /></div>
          <div><label className="label">Role</label><select className="input" {...register('role')}><option value="editor">Editor</option><option value="admin">Admin</option></select><p className="mt-1 text-xs text-mutedtext">Only superadmin can assign roles; others default to editor.</p></div>
          <div className="flex justify-end gap-3"><button type="button" className="btn-outline" onClick={()=>setOpen(false)}>Cancel</button><button className="btn-primary" disabled={isSubmitting}>{isSubmitting?'Saving...':'Create User'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete User" message="This user account will be permanently deleted." onCancel={()=>setDeleteId(null)} onConfirm={onDelete} />
    </div>
  );
}
